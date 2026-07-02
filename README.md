# SchedTracker 📚

A full-stack learning activity tracker with user authentication, admin approval workflow, and real-time study session tracking.

---

## Tech Stack
- **Frontend**: React 18 + Vite
- **Backend**: FastAPI (Python)
- **Database**: PostgreSQL
- **Auth**: JWT tokens + bcrypt

---

## Project Structure

```
schedtracker/
├── backend/
│   ├── main.py          # FastAPI routes
│   ├── models.py        # SQLAlchemy DB models
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── database.py      # DB connection config
│   ├── seed_admin.py    # One-time admin seeder
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── api/index.js          # API helper functions
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── Dashboard.jsx     # User dashboard
    │   │   └── AdminPage.jsx
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Database Schema

### `users`
| Column        | Type      | Notes                        |
|---------------|-----------|------------------------------|
| id            | SERIAL PK | id=1 is always the admin     |
| name          | TEXT      |                              |
| email         | TEXT      | unique                       |
| password_hash | TEXT      |                              |
| is_approved   | BOOLEAN   | false by default             |
| created_at    | TIMESTAMP |                              |

### `subjects`
| Column       | Type      | Notes              |
|--------------|-----------|--------------------|
| id           | SERIAL PK |                    |
| name         | TEXT      |                    |
| is_completed | BOOLEAN   | default false      |
| user_id      | INT FK    | → users.id         |
| created_at   | TIMESTAMP |                    |

### `studyHours`
| Column           | Type      | Notes                        |
|------------------|-----------|------------------------------|
| id               | SERIAL PK |                              |
| user_id          | INT FK    | → users.id                   |
| subject_id       | INT FK    | → subjects.id                |
| start_time       | TIMESTAMP | logged when "Start" clicked  |
| end_time         | TIMESTAMP | logged when "End" clicked    |
| duration_minutes | FLOAT     | computed on end              |

---

## Setup Instructions

### 1. PostgreSQL Database

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE schedtracker;"
```

### 2. Backend Setup

```bash
cd schedtracker/backend

# Install dependencies
pip install -r requirements.txt

# Set DB URL (optional, default is postgres://postgres:postgres@localhost:5432/schedtracker)
export DATABASE_URL="postgresql://YOUR_USER:YOUR_PASS@localhost:5432/schedtracker"

# Seed the admin user (run once!)
python seed_admin.py
# → Admin credentials: admin@schedtracker.com / admin123

# Start the API server
uvicorn main:app --reload --port 8000
```

The API will be at: http://localhost:8000  
Swagger docs: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd schedtracker/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be at: http://localhost:3000

---

## Usage Flow

### Admin
1. Log in with `admin@schedtracker.com` / `admin123`
2. Go to **Pending** tab to see new registrations
3. Click **Approve** or **Reject**
4. View all users and their study logs

### Users
1. Register an account on the login page
2. Wait for admin approval
3. Once approved, log in and:
   - Add subjects with **+ Add**
   - Click **▶ Start Study** to begin a session
   - Click **⏹ End Study** to stop — duration is auto-calculated
   - Click **✓ Complete** to mark a subject as done

---

## API Endpoints

### Auth
| Method | Path            | Description        |
|--------|-----------------|--------------------|
| POST   | /auth/register  | Register user      |
| POST   | /auth/login     | Login, get token   |

### Admin (requires admin token)
| Method | Path                      | Description              |
|--------|---------------------------|--------------------------|
| GET    | /admin/pending-users      | List pending users       |
| GET    | /admin/all-users          | List all users           |
| POST   | /admin/approve/{id}       | Approve user             |
| POST   | /admin/reject/{id}        | Reject & delete user     |
| GET    | /admin/all-study-hours    | All study sessions       |

### Subjects (requires user token)
| Method | Path                          | Description         |
|--------|-------------------------------|---------------------|
| GET    | /subjects                     | Get my subjects     |
| POST   | /subjects                     | Add subject         |
| PATCH  | /subjects/{id}/complete       | Toggle complete     |
| DELETE | /subjects/{id}                | Delete subject      |

### Study Hours (requires user token)
| Method | Path                          | Description            |
|--------|-------------------------------|------------------------|
| POST   | /study/start/{subject_id}     | Start study session    |
| POST   | /study/end/{subject_id}       | End study session      |
| GET    | /study/hours/{subject_id}     | Get hours for subject  |
| GET    | /study/active                 | Get active sessions    |

---

## Changing the Admin Password

After first login, you can update the admin credentials via the database:

```sql
-- Generate a new bcrypt hash via Python first, then:
UPDATE users SET password_hash = '<new_hash>' WHERE id = 1;
UPDATE users SET email = 'newemail@example.com' WHERE id = 1;
```
