"""
Run this once to create the admin user (id=1).
Usage: python seed_admin.py
"""
import bcrypt
from database import engine, SessionLocal
import models

models.Base.metadata.create_all(bind=engine)

db = SessionLocal()

existing = db.query(models.User).filter(models.User.id == 1).first()
if existing:
    print("Admin already exists.")
else:
    hashed = bcrypt.hashpw(b"admin123", bcrypt.gensalt()).decode()
    admin = models.User(
        id=1,
        name="Admin",
        email="admin@schedtracker.com",
        password_hash=hashed,
        is_approved=True
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)

    settings = models.UserSettings(user_id=admin.id, theme="dark", motivation_hidden=False, todo_hidden=False)
    db.add(settings)
    db.commit()
    print("Admin created: admin@schedtracker.com / admin123")

db.close()
