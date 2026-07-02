from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
import models
import schemas
from core.deps import require_admin
from core.helpers import is_qualifying_session

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/pending-users", response_model=list[schemas.UserOut])
def pending_users(admin=Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(models.User).filter(
        models.User.is_approved == False,
        models.User.is_deleted == False,
        models.User.id != 1,
    ).all()


@router.get("/all-users", response_model=list[schemas.UserOut])
def all_users(admin=Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(models.User).filter(
        models.User.is_deleted == False, models.User.id != 1
    ).all()


@router.post("/approve/{user_id}", response_model=schemas.MessageResponse)
def approve_user(user_id: int, admin=Depends(require_admin), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        models.User.id == user_id, models.User.is_deleted == False
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_approved = True
    db.commit()
    return {"message": f"User {user.name} approved"}


@router.post("/reject/{user_id}", response_model=schemas.MessageResponse)
def reject_user(user_id: int, admin=Depends(require_admin), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        models.User.id == user_id, models.User.is_deleted == False
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": "User rejected and removed"}


@router.get("/all-study-hours")
def all_study_hours(admin=Depends(require_admin), db: Session = Depends(get_db)):
    hours = db.query(models.StudyHour).filter(models.StudyHour.is_deleted == False).all()
    result = []
    for h in hours:
        # point 6: skip sub-5-minute completed sessions from admin log totals view,
        # but still list them as "discarded" so admin has visibility
        user = db.query(models.User).filter(models.User.id == h.user_id).first()
        subj = db.query(models.Subject).filter(models.Subject.id == h.subject_id).first()
        result.append({
            "id": h.id,
            "user_name": user.name if user else "Unknown",
            "subject_name": subj.name if subj else "Unknown",
            "start_time": h.start_time,
            "end_time": h.end_time,
            "duration_minutes": h.duration_minutes,
            "qualifies": is_qualifying_session(h.duration_minutes) if h.end_time else None,
        })
    return result
