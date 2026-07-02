import bcrypt
from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from fastapi import HTTPException

import models

MIN_SESSION_MINUTES = 5  # point 6: sessions under this don't count
IST = timezone(timedelta(hours=5, minutes=30))


def verify_category_password(db: Session, user_id: int, category: str, provided_password: str | None):
    """
    Point 7/9: if a password is set for this category, the provided_password
    must match it. If no password is set for the category, the action proceeds
    freely (no password required by default).
    """
    entry = db.query(models.CategoryPassword).filter(
        models.CategoryPassword.user_id == user_id,
        models.CategoryPassword.category == category,
        models.CategoryPassword.is_deleted == False,
    ).first()

    if not entry:
        return  # no password set for this category — allow action

    if not provided_password:
        raise HTTPException(status_code=401, detail=f"Password required for this action")

    if not bcrypt.checkpw(provided_password.encode(), entry.password_hash.encode()):
        raise HTTPException(status_code=401, detail="Incorrect password")


def is_qualifying_session(duration_minutes: float | None) -> bool:
    """Point 6: only sessions >= 5 minutes count toward totals/session counts."""
    return duration_minutes is not None and duration_minutes >= MIN_SESSION_MINUTES


def _next_ist_midnight_utc(after_utc: datetime) -> datetime:
    """Given a naive UTC datetime, return the next IST midnight (00:00 IST)
    that follows it, expressed back as a naive UTC datetime."""
    after_ist = after_utc.replace(tzinfo=timezone.utc).astimezone(IST)
    next_midnight_ist = (after_ist + timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)
    return next_midnight_ist.astimezone(timezone.utc).replace(tzinfo=None)


def auto_close_stale_sessions(db: Session, user_id: int) -> None:
    """
    Point 6/11: any session still open (end_time is NULL) that started before
    the most recent IST midnight is auto-closed AT that midnight boundary —
    capping its duration there rather than leaving it open indefinitely or
    bleeding into the next day's totals. This runs server-side on every read
    of active-session state, so it doesn't depend on a browser tab being open
    (which was the root cause of the original bug where End was unavailable
    until the next morning).
    """
    now_utc = datetime.utcnow()
    open_sessions = db.query(models.StudyHour).filter(
        models.StudyHour.user_id == user_id,
        models.StudyHour.end_time == None,
        models.StudyHour.is_deleted == False,
    ).all()

    for s in open_sessions:
        boundary = _next_ist_midnight_utc(s.start_time)
        if now_utc >= boundary:
            s.end_time = boundary
            delta = boundary - s.start_time
            s.duration_minutes = round(delta.total_seconds() / 60, 2)

    if open_sessions:
        db.commit()
