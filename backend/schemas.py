from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List


# ── Auth ──────────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    token: str
    role: str
    name: str
    user_id: int


class MessageResponse(BaseModel):
    message: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    is_approved: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ── Subjects ──────────────────────────────────────────────────────────────────

class SubjectCreate(BaseModel):
    name: str
    password: Optional[str] = None  # point 7: add subject can be password gated


class SubjectOut(BaseModel):
    id: int
    name: str
    is_completed: bool
    user_id: int
    created_at: datetime
    completed_at: datetime | None

    class Config:
        from_attributes = True


class SubjectActionRequest(BaseModel):
    """Used for complete/undo/edit/delete actions that may require a password."""
    password: Optional[str] = None


class SubjectEditRequest(BaseModel):
    name: str
    password: Optional[str] = None


# ── Profile ───────────────────────────────────────────────────────────────────

class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None


class ProfileOut(BaseModel):
    id: int
    name: str
    email: str
    created_at: Optional[str] = None  # masked unless verified, point 7
    total_subjects: int
    total_sessions: int
    total_minutes: float
    member_since_locked: bool = False

    class Config:
        from_attributes = True


class VerifyPasswordRequest(BaseModel):
    category: str
    password: str


# ── Motivation & Todo ─────────────────────────────────────────────────────────

class MotivationCreate(BaseModel):
    text: str


class MotivationOut(BaseModel):
    id: int
    text: str
    created_at: datetime

    class Config:
        from_attributes = True


class TodoCreate(BaseModel):
    text: str


class TodoOut(BaseModel):
    id: int
    text: str
    is_done: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ── Settings ──────────────────────────────────────────────────────────────────

class SettingsOut(BaseModel):
    theme: str
    motivation_hidden: bool
    todo_hidden: bool

    class Config:
        from_attributes = True


class SettingsUpdate(BaseModel):
    theme: Optional[str] = None
    motivation_hidden: Optional[bool] = None
    todo_hidden: Optional[bool] = None


# ── Sessions ──────────────────────────────────────────────────────────────────

class SessionOut(BaseModel):
    id: int
    subject_id: int
    subject_name: str
    start_time: datetime
    end_time: Optional[datetime]
    duration_minutes: Optional[float]
    is_active: bool

    class Config:
        from_attributes = True


# ── Passwords (category password management) ─────────────────────────────────

class CategoryPasswordSet(BaseModel):
    category: str
    new_password: str
    account_password: str  # verify identity with login password before setting


class CategoryPasswordChange(BaseModel):
    category: str
    current_category_password: str
    new_password: str


class CategoryPasswordDelete(BaseModel):
    category: str
    account_password: str
    category_password: str


class CategoryStatusOut(BaseModel):
    category: str
    is_set: bool
