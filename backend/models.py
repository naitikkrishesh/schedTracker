from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    is_approved = Column(Boolean, default=False)
    is_deleted = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    subjects = relationship("Subject", back_populates="user", cascade="all, delete-orphan")
    study_hours = relationship("StudyHour", back_populates="user", cascade="all, delete-orphan")
    motivations = relationship("Motivation", back_populates="user", cascade="all, delete-orphan")
    todos = relationship("Todo", back_populates="user", cascade="all, delete-orphan")
    passwords = relationship("CategoryPassword", back_populates="user", cascade="all, delete-orphan")
    settings = relationship("UserSettings", back_populates="user", uselist=False, cascade="all, delete-orphan")


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    is_completed = Column(Boolean, default=False)
    is_deleted = Column(Boolean, default=False)  # soft delete
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    user = relationship("User", back_populates="subjects")
    study_hours = relationship("StudyHour", back_populates="subject", cascade="all, delete-orphan")


class StudyHour(Base):
    __tablename__ = "studyHours"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=True)
    duration_minutes = Column(Float, nullable=True)
    is_deleted = Column(Boolean, default=False)  # soft delete

    user = relationship("User", back_populates="study_hours")
    subject = relationship("Subject", back_populates="study_hours")


class Motivation(Base):
    """Point 1: motivation list, CRUD."""
    __tablename__ = "motivations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    text = Column(String, nullable=False)
    is_deleted = Column(Boolean, default=False)  # soft delete
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="motivations")


class Todo(Base):
    """Point 1: to-do list, CRUD."""
    __tablename__ = "todos"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    text = Column(String, nullable=False)
    is_done = Column(Boolean, default=False)
    is_deleted = Column(Boolean, default=False)  # soft delete
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="todos")


class CategoryPassword(Base):
    """Point 7/8/9: per-action passwords (subject_complete, add_subject, undo_complete,
    delete_session, view_member_since). One row per user+category."""
    __tablename__ = "passwords"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    category = Column(String, nullable=False)  # e.g. "subject_complete"
    password_hash = Column(String, nullable=False)
    is_deleted = Column(Boolean, default=False)  # soft delete
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="passwords")


class UserSettings(Base):
    """Point 3: theme + panel visibility, one row per user (no soft delete needed —
    singleton row that's always upserted)."""
    __tablename__ = "user_settings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    theme = Column(String, default="dark")  # "dark" | "light"
    motivation_hidden = Column(Boolean, default=False)
    todo_hidden = Column(Boolean, default=False)

    user = relationship("User", back_populates="settings")
