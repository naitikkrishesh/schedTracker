from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
import models
import schemas
from core.deps import get_current_user

router = APIRouter(prefix="/settings", tags=["settings"])


def _get_or_create_settings(db: Session, user_id: int) -> models.UserSettings:
    settings = db.query(models.UserSettings).filter(models.UserSettings.user_id == user_id).first()
    if not settings:
        settings = models.UserSettings(user_id=user_id, theme="dark", motivation_hidden=False, todo_hidden=False)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.get("", response_model=schemas.SettingsOut)
def get_settings(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    return _get_or_create_settings(db, current_user.id)


@router.patch("", response_model=schemas.SettingsOut)
def update_settings(data: schemas.SettingsUpdate, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Point 2 & 3: theme persists permanently; motivation_hidden/todo_hidden are meant
    to reset on every login per the spec ("resets on every login"), so the frontend
    resets them via PATCH right after login rather than the backend auto-resetting —
    see AuthContext.login() which calls this.
    """
    settings = _get_or_create_settings(db, current_user.id)
    if data.theme is not None:
        settings.theme = data.theme
    if data.motivation_hidden is not None:
        settings.motivation_hidden = data.motivation_hidden
    if data.todo_hidden is not None:
        settings.todo_hidden = data.todo_hidden
    db.commit()
    db.refresh(settings)
    return settings
