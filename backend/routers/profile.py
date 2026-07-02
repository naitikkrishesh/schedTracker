from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import bcrypt

from database import get_db
import models
import schemas
from core.deps import get_current_user
from core.helpers import is_qualifying_session

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("", response_model=schemas.ProfileOut)
def get_profile(reveal_member_since: bool = False, password: str = None,
                 current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    subjects = db.query(models.Subject).filter(
        models.Subject.user_id == current_user.id, models.Subject.is_deleted == False
    ).all()
    hours = db.query(models.StudyHour).filter(
        models.StudyHour.user_id == current_user.id, models.StudyHour.is_deleted == False
    ).all()

    # point 6: only qualifying (>=5 min) sessions count
    qualifying = [h for h in hours if h.end_time is not None and is_qualifying_session(h.duration_minutes)]
    total_minutes = sum(h.duration_minutes for h in qualifying)

    # point 7: member_since is locked behind a category password if one is set
    pw_entry = db.query(models.CategoryPassword).filter(
        models.CategoryPassword.user_id == current_user.id,
        models.CategoryPassword.category == "view_member_since",
        models.CategoryPassword.is_deleted == False,
    ).first()

    member_since_locked = False
    created_at_str = current_user.created_at.isoformat()

    if pw_entry:
        if not reveal_member_since or not password or not bcrypt.checkpw(password.encode(), pw_entry.password_hash.encode()):
            member_since_locked = True
            created_at_str = None

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "created_at": created_at_str,
        "total_subjects": len(subjects),
        "total_sessions": len(qualifying),
        "total_minutes": round(total_minutes, 2),
        "member_since_locked": member_since_locked,
    }


@router.patch("", response_model=schemas.MessageResponse)
def update_profile(data: schemas.UpdateProfileRequest, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == current_user.id).first()

    if data.name and data.name.strip():
        user.name = data.name.strip()

    if data.email and data.email != user.email:
        existing = db.query(models.User).filter(
            models.User.email == data.email, models.User.id != user.id, models.User.is_deleted == False
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already in use")
        user.email = data.email

    if data.new_password:
        if not data.current_password:
            raise HTTPException(status_code=400, detail="Current password is required to set a new password")
        if not bcrypt.checkpw(data.current_password.encode(), user.password_hash.encode()):
            raise HTTPException(status_code=400, detail="Current password is incorrect")
        if len(data.new_password) < 6:
            raise HTTPException(status_code=400, detail="New password must be at least 6 characters")
        user.password_hash = bcrypt.hashpw(data.new_password.encode(), bcrypt.gensalt()).decode()

    db.commit()
    return {"message": "Profile updated successfully"}
