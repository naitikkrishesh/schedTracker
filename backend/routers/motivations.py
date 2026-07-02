from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
import models
import schemas
from core.deps import get_current_user

router = APIRouter(prefix="/motivations", tags=["motivations"])


@router.get("", response_model=list[schemas.MotivationOut])
def list_motivations(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(models.Motivation).filter(
        models.Motivation.user_id == current_user.id, models.Motivation.is_deleted == False
    ).order_by(models.Motivation.created_at.desc()).all()


@router.post("", response_model=schemas.MotivationOut)
def add_motivation(data: schemas.MotivationCreate, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    if not data.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    entry = models.Motivation(text=data.text.strip(), user_id=current_user.id)
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.patch("/{motivation_id}", response_model=schemas.MotivationOut)
def edit_motivation(motivation_id: int, data: schemas.MotivationCreate, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    entry = db.query(models.Motivation).filter(
        models.Motivation.id == motivation_id, models.Motivation.user_id == current_user.id,
        models.Motivation.is_deleted == False,
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Motivation not found")
    entry.text = data.text.strip()
    db.commit()
    db.refresh(entry)
    return entry


@router.delete("/{motivation_id}", response_model=schemas.MessageResponse)
def delete_motivation(motivation_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    entry = db.query(models.Motivation).filter(
        models.Motivation.id == motivation_id, models.Motivation.user_id == current_user.id,
        models.Motivation.is_deleted == False,
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Motivation not found")
    entry.is_deleted = True  # point 4: soft delete
    db.commit()
    return {"message": "Motivation deleted"}
