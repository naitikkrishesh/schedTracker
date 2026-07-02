from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import bcrypt

from database import get_db
import models
import schemas
from core.deps import get_current_user

router = APIRouter(prefix="/passwords", tags=["passwords"])

VALID_CATEGORIES = [
    "subject_complete",
    "undo_complete",
    "add_subject",
    "edit_subject",
    "delete_subject",
    "delete_session",
    "view_member_since",
]


@router.get("/categories", response_model=list[schemas.CategoryStatusOut])
def list_categories(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    """Point 9: shows which categories currently have a password set."""
    set_categories = {
        p.category for p in db.query(models.CategoryPassword).filter(
            models.CategoryPassword.user_id == current_user.id,
            models.CategoryPassword.is_deleted == False,
        ).all()
    }
    return [{"category": c, "is_set": c in set_categories} for c in VALID_CATEGORIES]


@router.post("/set", response_model=schemas.MessageResponse)
def set_category_password(data: schemas.CategoryPasswordSet, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    if data.category not in VALID_CATEGORIES:
        raise HTTPException(status_code=400, detail="Invalid category")
    if len(data.new_password) < 4:
        raise HTTPException(status_code=400, detail="Password must be at least 4 characters")

    # point 8/9: must verify account (login) password before setting a category password
    user = db.query(models.User).filter(models.User.id == current_user.id).first()
    if not bcrypt.checkpw(data.account_password.encode(), user.password_hash.encode()):
        raise HTTPException(status_code=401, detail="Account password is incorrect")

    existing = db.query(models.CategoryPassword).filter(
        models.CategoryPassword.user_id == current_user.id,
        models.CategoryPassword.category == data.category,
        models.CategoryPassword.is_deleted == False,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="A password already exists for this category. Use change instead.")

    hashed = bcrypt.hashpw(data.new_password.encode(), bcrypt.gensalt()).decode()
    entry = models.CategoryPassword(user_id=current_user.id, category=data.category, password_hash=hashed)
    db.add(entry)
    db.commit()
    return {"message": f"Password set for {data.category}"}


@router.post("/change", response_model=schemas.MessageResponse)
def change_category_password(data: schemas.CategoryPasswordChange, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    entry = db.query(models.CategoryPassword).filter(
        models.CategoryPassword.user_id == current_user.id,
        models.CategoryPassword.category == data.category,
        models.CategoryPassword.is_deleted == False,
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="No password set for this category yet")

    if not bcrypt.checkpw(data.current_category_password.encode(), entry.password_hash.encode()):
        raise HTTPException(status_code=401, detail="Current category password is incorrect")

    if len(data.new_password) < 4:
        raise HTTPException(status_code=400, detail="Password must be at least 4 characters")

    entry.password_hash = bcrypt.hashpw(data.new_password.encode(), bcrypt.gensalt()).decode()
    db.commit()
    return {"message": f"Password updated for {data.category}"}


@router.post("/delete", response_model=schemas.MessageResponse)
def delete_category_password(data: schemas.CategoryPasswordDelete, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    """Point 9: deletion requires BOTH account password AND the category password."""
    user = db.query(models.User).filter(models.User.id == current_user.id).first()
    if not bcrypt.checkpw(data.account_password.encode(), user.password_hash.encode()):
        raise HTTPException(status_code=401, detail="Account password is incorrect")

    entry = db.query(models.CategoryPassword).filter(
        models.CategoryPassword.user_id == current_user.id,
        models.CategoryPassword.category == data.category,
        models.CategoryPassword.is_deleted == False,
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="No password set for this category")

    if not bcrypt.checkpw(data.category_password.encode(), entry.password_hash.encode()):
        raise HTTPException(status_code=401, detail="Category password is incorrect")

    # point 4: soft delete
    entry.is_deleted = True
    db.commit()
    return {"message": f"Password removed for {data.category}"}
