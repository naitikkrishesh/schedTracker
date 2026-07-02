from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone, timedelta

from database import get_db
import models
import schemas
from core.deps import get_current_user
from core.helpers import verify_category_password, is_qualifying_session, auto_close_stale_sessions

router = APIRouter(prefix="/subjects", tags=["subjects"])

IST = timezone(timedelta(hours=5, minutes=30))


def _qualifying_hours_query(db: Session, user_id: int, subject_id: int):
    """All ended sessions for a subject that meet the 5-min minimum (point 6)."""
    entries = db.query(models.StudyHour).filter(
        models.StudyHour.user_id == user_id,
        models.StudyHour.subject_id == subject_id,
        models.StudyHour.is_deleted == False,
    ).all()
    return entries


@router.get("", response_model=list[schemas.SubjectOut])
def get_subjects(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(models.Subject).filter(
        models.Subject.user_id == current_user.id, models.Subject.is_deleted == False
    ).order_by(models.Subject.created_at.desc()).all()


@router.post("", response_model=schemas.SubjectOut)
def add_subject(data: schemas.SubjectCreate, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    # point 7: add_subject can be password gated
    verify_category_password(db, current_user.id, "add_subject", data.password)

    subj = models.Subject(name=data.name, user_id=current_user.id)
    db.add(subj)
    db.commit()
    db.refresh(subj)
    return subj


@router.patch("/{subject_id}", response_model=schemas.SubjectOut)
def edit_subject(subject_id: int, data: schemas.SubjectEditRequest, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    # point 15: edit subject upon verification (reuses add_subject category password, since
    # there's no separate "edit_subject" category specified in requirements — using add_subject
    # would be wrong; instead we gate it under its own category for clarity)
    verify_category_password(db, current_user.id, "edit_subject", data.password)

    subj = db.query(models.Subject).filter(
        models.Subject.id == subject_id, models.Subject.user_id == current_user.id,
        models.Subject.is_deleted == False,
    ).first()
    if not subj:
        raise HTTPException(status_code=404, detail="Subject not found")
    subj.name = data.name
    db.commit()
    db.refresh(subj)
    return subj


@router.patch("/{subject_id}/complete", response_model=schemas.SubjectOut)
def toggle_complete(subject_id: int, data: schemas.SubjectActionRequest, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    subj = db.query(models.Subject).filter(
        models.Subject.id == subject_id, models.Subject.user_id == current_user.id,
        models.Subject.is_deleted == False,
    ).first()
    if not subj:
        raise HTTPException(status_code=404, detail="Subject not found")

    # point 7: different category password for marking done vs undo
    category = "undo_complete" if subj.is_completed else "subject_complete"
    verify_category_password(db, current_user.id, category, data.password)

    subj.is_completed = not subj.is_completed
    if subj.is_completed:
        subj.completed_at = datetime.utcnow()
    else:
        subj.completed_at = None

    db.commit()
    db.refresh(subj)
    return subj


@router.delete("/{subject_id}", response_model=schemas.MessageResponse)
def delete_subject(subject_id: int, data: schemas.SubjectActionRequest, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    subj = db.query(models.Subject).filter(
        models.Subject.id == subject_id, models.Subject.user_id == current_user.id,
        models.Subject.is_deleted == False,
    ).first()
    if not subj:
        raise HTTPException(status_code=404, detail="Subject not found")

    verify_category_password(db, current_user.id, "delete_subject", data.password)

    # point 4: soft delete only
    subj.is_deleted = True
    db.commit()
    return {"message": "Subject deleted"}


# ── Study sessions for a subject ─────────────────────────────────────────────

@router.post("/{subject_id}/study/start")
def start_study(subject_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    # point 6/11: close out any session that has crossed an IST midnight boundary
    # first, so a forgotten/stale open session never blocks starting a new one.
    auto_close_stale_sessions(db, current_user.id)

    # point 5 (global single-session rule lives in main study router too, but enforce here as well)
    active_any = db.query(models.StudyHour).filter(
        models.StudyHour.user_id == current_user.id,
        models.StudyHour.end_time == None,
        models.StudyHour.is_deleted == False,
    ).first()
    if active_any:
        raise HTTPException(status_code=400, detail="A study session is already active. End it before starting another.")

    entry = models.StudyHour(user_id=current_user.id, subject_id=subject_id, start_time=datetime.utcnow())
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return {"message": "Study started", "entry_id": entry.id, "start_time": entry.start_time}


@router.post("/{subject_id}/study/end")
def end_study(subject_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    active = db.query(models.StudyHour).filter(
        models.StudyHour.user_id == current_user.id,
        models.StudyHour.subject_id == subject_id,
        models.StudyHour.end_time == None,
        models.StudyHour.is_deleted == False,
    ).first()
    if not active:
        raise HTTPException(status_code=400, detail="No active study session for this subject")

    active.end_time = datetime.utcnow()
    delta = active.end_time - active.start_time
    active.duration_minutes = round(delta.total_seconds() / 60, 2)
    db.commit()
    db.refresh(active)
    return {
        "message": "Study ended",
        "duration_minutes": active.duration_minutes,
        "qualifies": is_qualifying_session(active.duration_minutes),
    }


@router.get("/{subject_id}/study/hours")
def get_study_hours(subject_id: int, date_filter: str = "all", custom_date: str = None,
                     current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    """
    point 10: date_filter = "today" | "yesterday" | "custom" | "all"
    Only qualifying sessions (>=5 min, point 6) count toward total_minutes/sessions.
    Active (ongoing) sessions are always reported via is_active regardless of filter.
    point 6/11: stale sessions crossing IST midnight are auto-closed first.
    """
    auto_close_stale_sessions(db, current_user.id)

    entries = _qualifying_hours_query(db, current_user.id, subject_id)

    active = any(e.end_time is None for e in entries)

    filtered = _apply_date_filter(entries, date_filter, custom_date)
    qualifying = [e for e in filtered if e.end_time is not None and is_qualifying_session(e.duration_minutes)]

    total = sum(e.duration_minutes for e in qualifying)
    return {"total_minutes": round(total, 2), "is_active": active, "sessions": len(qualifying)}


@router.get("/{subject_id}/study/sessions")
def get_sessions(subject_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    entries = db.query(models.StudyHour).filter(
        models.StudyHour.user_id == current_user.id,
        models.StudyHour.subject_id == subject_id,
        models.StudyHour.is_deleted == False,
    ).order_by(models.StudyHour.start_time.desc()).all()
    return [
        {
            "id": e.id,
            "start_time": e.start_time,
            "end_time": e.end_time,
            "duration_minutes": e.duration_minutes,
            "is_active": e.end_time is None,
            "qualifies": is_qualifying_session(e.duration_minutes) if e.end_time else None,
        }
        for e in entries
    ]


def _apply_date_filter(entries, date_filter: str, custom_date: str):
    if date_filter == "all" or not date_filter:
        return entries

    ist_offset = timedelta(hours=5, minutes=30)

    def to_ist_day(dt: datetime):
        dt_utc = dt.replace(tzinfo=timezone.utc)
        ist = dt_utc + ist_offset
        return ist.date()

    now_ist = (datetime.utcnow().replace(tzinfo=timezone.utc) + ist_offset).date()

    if date_filter == "today":
        target = now_ist
    elif date_filter == "yesterday":
        target = now_ist - timedelta(days=1)
    elif date_filter == "custom" and custom_date:
        target = datetime.strptime(custom_date, "%Y-%m-%d").date()
    else:
        return entries

    return [e for e in entries if to_ist_day(e.start_time) == target]
