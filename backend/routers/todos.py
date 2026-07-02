from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
import models
import schemas
from core.deps import get_current_user

router = APIRouter(prefix="/todos", tags=["todos"])


@router.get("", response_model=list[schemas.TodoOut])
def list_todos(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(models.Todo).filter(
        models.Todo.user_id == current_user.id, models.Todo.is_deleted == False
    ).order_by(models.Todo.created_at.desc()).all()


@router.post("", response_model=schemas.TodoOut)
def add_todo(data: schemas.TodoCreate, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    if not data.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    entry = models.Todo(text=data.text.strip(), user_id=current_user.id)
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.patch("/{todo_id}", response_model=schemas.TodoOut)
def edit_todo(todo_id: int, data: schemas.TodoCreate, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    entry = db.query(models.Todo).filter(
        models.Todo.id == todo_id, models.Todo.user_id == current_user.id, models.Todo.is_deleted == False
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Todo not found")
    entry.text = data.text.strip()
    db.commit()
    db.refresh(entry)
    return entry


@router.patch("/{todo_id}/toggle", response_model=schemas.TodoOut)
def toggle_todo(todo_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    entry = db.query(models.Todo).filter(
        models.Todo.id == todo_id, models.Todo.user_id == current_user.id, models.Todo.is_deleted == False
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Todo not found")
    entry.is_done = not entry.is_done
    db.commit()
    db.refresh(entry)
    return entry


@router.delete("/{todo_id}", response_model=schemas.MessageResponse)
def delete_todo(todo_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    entry = db.query(models.Todo).filter(
        models.Todo.id == todo_id, models.Todo.user_id == current_user.id, models.Todo.is_deleted == False
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Todo not found")
    entry.is_deleted = True  # point 4: soft delete
    db.commit()
    return {"message": "Todo deleted"}
