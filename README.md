# SchedTracker 📚

A full-stack learning activity tracker built with **React**, **FastAPI**, and **PostgreSQL**.

---

## Quick Start

```bash
# 1. Create the database
psql -U postgres -c "CREATE DATABASE schedtracker;"

# 2. Start everything
bash start.sh
```

Open `http://localhost:3000` — admin login: `admin@schedtracker.com` / `admin123`

---

## Pages & URLs

| URL | Who can access | Purpose |
|-----|----------------|---------|
| `/` or `/home` | Everyone | Home / landing page |
| `/login` | Guest only | Sign in or register |
| `/dashboard` | Logged-in users | Main study tracker |
| `/sessions` | Logged-in users | All session history |
| `/subjects` | Logged-in users | Manage subjects |
| `/profile` | Logged-in users | Edit profile & stats |
| `/password` | Logged-in users | Manage action passwords |
| `/admin` | Admin only | Approve users, view all logs |

---

## Features

### 🏠 Home Page
A public landing page at `/` and `/home`. Visitors see all features explained, with Sign In and Get Started buttons. Automatically redirects to the dashboard if already logged in. Light mode by default.

### 🔐 Admin Approval Workflow
New registrations go to a pending queue. The admin (`id=1`) must approve each account before the user can log in. Rejection deletes the account.

### 📚 Subject Tracking
- Add, edit, and delete subjects — all actions password-gated if a category password is set.
- Mark subjects complete or undo completion (separate password categories).
- Dashboard shows All / Active / Done filter tabs.

### ⏱ Live Study Sessions
- Start and end a study session per subject with one click.
- Live elapsed timer shown while a session is active.
- Only one session can be active at a time across all subjects.
- Sessions auto-close at IST midnight if left open (server-side, no browser dependency).

### 📊 Smart Session Counting
- Sessions **under 5 minutes** are excluded from all totals and session counts.
- They remain visible in `/sessions` tagged "not counted" for transparency.

### 🗓 Date Filtering (Dashboard)
Filter the subject table and totals by:
- **Today** (default)
- **Yesterday**
- **Custom date** (date picker)
- **Entire Period** (all time)

Footer row always reflects only the currently selected date range.

### ✨ Motivation Panel
- Collapsible panel on the left of the dashboard.
- Add, edit, and delete personal motivation notes using an **inline textarea** (Ctrl+Enter to save).
- Hidden state persists in the database — stays hidden across logins until restored.
- Restore from the profile dropdown menu (avatar icon → top-right).

### ✅ To-Do Panel
- Collapsible panel on the right of the dashboard.
- Add tasks with an **inline textarea**, check them off, edit, and delete.
- Hidden state persists same as motivation panel.

### 🔒 Action Passwords
Optional per-action passwords stored in a `passwords` table. No password = action proceeds directly (no modal shown).

| Category | When prompted |
|----------|---------------|
| `subject_complete` | Marking a subject done |
| `undo_complete` | Undoing completion |
| `add_subject` | Adding a new subject |
| `edit_subject` | Renaming a subject |
| `delete_subject` | Deleting a subject |
| `delete_session` | Deleting a session |
| `view_member_since` | Revealing join date on profile |

Start and End study are **never** password-gated.

Manage passwords at `/password` — reached via a subtle secret button at the bottom of the Profile page.
Setting a password requires your account (login) password. Deleting requires both account and category password.

### 🌙 Dark / Light Mode
- Toggle from the profile dropdown (avatar → top-right on every page).
- Preference saved in the `user_settings` table and synced across sessions.
- Home and login pages always use light mode.

### 📈 Profile Page (`/profile`)
Shows your stats at a glance:
- **Total Subjects** → click to go to `/subjects`
- **Study Sessions** → click to go to `/sessions`
- **Total Study Time** (qualifying sessions only)
- **Member Since** (can be locked behind a password)

Edit name, email, and password from the same page. Secret button leads to `/password`.

### ⏱ Sessions Page (`/sessions`)
- Full searchable, paginated (15 per page) table of every session.
- Filter by All / Qualifying (≥5m) / Live.
- Delete any completed session (password-gated if set).
- **Footer totals count all qualifying sessions across all pages** (not just the current view).

### 📋 Subjects Page (`/subjects`)
- Searchable, paginated (10 per page) table of all subjects.
- Edit name or delete with password verification.
- Footer shows total, completed, and in-progress counts.

### ♻️ Soft Delete
Every table has an `is_deleted` column (default `false`). Deletes set this flag rather than removing rows. All queries filter `is_deleted = false`.

### 🛡 Settings Persistence
A `user_settings` table stores one row per user:
- `theme` — dark or light
- `motivation_hidden` — panel visibility
- `todo_hidden` — panel visibility

Panel-hidden state now **persists permanently** until explicitly restored.

---

## Backend Structure

```
backend/
├── main.py                 # App entry — wires all routers
├── models.py               # All SQLAlchemy models
├── schemas.py              # All Pydantic schemas
├── database.py             # DB connection
├── seed_admin.py           # One-time admin seeder
├── core/
│   ├── deps.py             # JWT auth dependencies
│   └── helpers.py          # Password-gate checker, 5-min filter, IST midnight auto-close
└── routers/
    ├── auth.py             # Register / login
    ├── admin.py            # Pending users, approve, reject
    ├── subjects.py         # CRUD + nested study start/end/hours/sessions
    ├── sessions.py         # Global session list, delete, active-session check
    ├── profile.py          # Get & update profile
    ├── passwords.py        # Category password set/change/delete
    ├── motivations.py      # Motivation CRUD
    ├── todos.py            # To-do CRUD
    └── settings.py         # Theme + panel visibility
```

---

## Database Tables

| Table | Soft Delete | Description |
|-------|-------------|-------------|
| `users` | ✓ | `id=1` is admin |
| `subjects` | ✓ | User's study subjects |
| `studyHours` | ✓ | Individual study sessions with start/end/duration |
| `motivations` | ✓ | Personal motivation notes |
| `todos` | ✓ | Task list items |
| `passwords` | ✓ | Per-action category passwords (bcrypt hashed) |
| `user_settings` | — | Singleton row per user: theme, panel visibility |

---

## Setup (Manual)

### Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Edit backend/.env with your DB credentials
cp .env.example .env

python seed_admin.py              # Creates admin@schedtracker.com / admin123
uvicorn main:app --reload --port 8000
```

API docs: `http://localhost:8000/docs`

### Frontend
```bash
cd frontend
npm install
npm run dev                        # → http://localhost:3000
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Vite |
| Backend | FastAPI, SQLAlchemy 2 |
| Database | PostgreSQL (SQLite for dev/testing) |
| Auth | JWT (PyJWT), bcrypt |
| Styling | CSS-in-JS (inline `<style>` per component) |
