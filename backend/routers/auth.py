from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import bcrypt

from database import get_db
import models
import schemas
from core.deps import create_token

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=schemas.MessageResponse)
def register(data: schemas.RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(
        models.User.email == data.email, models.User.is_deleted == False
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt()).decode()
    user = models.User(name=data.name, email=data.email, password_hash=hashed, is_approved=False)
    db.add(user)
    db.commit()
    db.refresh(user)

    # Create default settings row for this user (point 3)
    settings = models.UserSettings(user_id=user.id, theme="dark", motivation_hidden=False, todo_hidden=False)
    db.add(settings)
    db.commit()

    return {"message": "Registration submitted. Awaiting admin approval."}


@router.post("/login", response_model=schemas.LoginResponse)
def login(data: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        models.User.email == data.email, models.User.is_deleted == False
    ).first()
    if not user or not bcrypt.checkpw(data.password.encode(), user.password_hash.encode()):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if user.id != 1 and not user.is_approved:
        raise HTTPException(status_code=403, detail="Account pending admin approval")

    # Ensure settings row exists (covers users created before settings table existed)
    settings = db.query(models.UserSettings).filter(models.UserSettings.user_id == user.id).first()
    if not settings:
        settings = models.UserSettings(user_id=user.id, theme="dark", motivation_hidden=False, todo_hidden=False)
        db.add(settings)
        db.commit()

    role = "admin" if user.id == 1 else "user"
    token = create_token(user.id, role)
    return {"token": token, "role": role, "name": user.name, "user_id": user.id}
