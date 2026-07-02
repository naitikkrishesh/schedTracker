print("sessions.py loaded")
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
import models
import schemas
from core.deps import get_current_user
from core.helpers import verify_category_password, is_qualifying_session, auto_close_stale_sessions

router = APIRouter(prefix="/sessions", tags=["sessions"])

 
@router.get("", response_model=list[schemas.SessionOut])
def list_sessions(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    """Point 5: all sessions across all subjects, for the /sessions page."""
    entries = db.query(models.StudyHour).filter(
        models.StudyHour.user_id == current_user.id,
        models.StudyHour.is_deleted == False,
    ).order_by(models.StudyHour.start_time.desc()).all()

    result = []
    for e in entries:
        subj = db.query(models.Subject).filter(models.Subject.id == e.subject_id).first()
        result.append({
            "id": e.id,
            "subject_id": e.subject_id,
            "subject_name": subj.name if subj else "Deleted subject",
            "start_time": e.start_time,
            "end_time": e.end_time,
            "duration_minutes": e.duration_minutes,
            "is_active": e.end_time is None,
        })
    return result


@router.delete("/{session_id}", response_model=schemas.MessageResponse)
def delete_session(session_id: int, data: schemas.SubjectActionRequest, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    """Point 7: delete_session requires its own category password if set."""
    entry = db.query(models.StudyHour).filter(
        models.StudyHour.id == session_id,
        models.StudyHour.user_id == current_user.id,
        models.StudyHour.is_deleted == False,
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Session not found")

    verify_category_password(db, current_user.id, "delete_session", data.password)

    # point 4: soft delete
    entry.is_deleted = True
    db.commit()
    return {"message": "Session deleted"}


@router.get("/active/current")
def get_active_session(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Point 5 & 14: used globally (every page) to show 'You are Studying' banner
    and to enforce single-active-session-at-a-time.
    Point 6/11: also lazily auto-closes any session that crossed IST midnight.
    """
    auto_close_stale_sessions(db, current_user.id)

    active = db.query(models.StudyHour).filter(
        models.StudyHour.user_id == current_user.id,
        models.StudyHour.end_time == None,
        models.StudyHour.is_deleted == False,
    ).first()
    if not active:
        return {"active": False}

    subj = db.query(models.Subject).filter(models.Subject.id == active.subject_id).first()
    return {
        "active": True,
        "session_id": active.id,
        "subject_id": active.subject_id,
        "subject_name": subj.name if subj else "Unknown",
        "start_time": active.start_time,
    }
