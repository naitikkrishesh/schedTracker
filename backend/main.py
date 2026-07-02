from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine
import models

from routers import auth, admin, subjects, sessions, profile, passwords, motivations, todos, settings

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="SchedTracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(subjects.router)
app.include_router(sessions.router)
app.include_router(profile.router)
app.include_router(passwords.router)
app.include_router(motivations.router)
app.include_router(todos.router)
app.include_router(settings.router)


@app.get("/")
def root():
    return {"status": "SchedTracker API running"}
