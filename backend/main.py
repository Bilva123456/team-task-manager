"""
TeamTask Manager — FastAPI Backend
Entry point: registers middleware, routers, and database setup.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import settings
from app.database import create_tables
from app.routers import auth_router, projects_router, tasks_router, dashboard_router

# ── App factory ────────────────────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    description="A production-ready team task management API with RBAC.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ───────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(projects_router)
app.include_router(tasks_router)
app.include_router(dashboard_router)


# ── Startup ────────────────────────────────────────────────────────────────────
@app.on_event("startup")
def on_startup():
    """Create database tables on startup if they don't exist."""
    create_tables()


# ── Health check ───────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
def health_check():
    return {"status": "ok", "app": settings.APP_NAME, "version": "1.0.0"}


# ── Seed data endpoint (dev only) ──────────────────────────────────────────────
@app.post("/seed", tags=["Development"], include_in_schema=settings.DEBUG)
def seed_database(db=None):
    """Seed the database with sample data for development/testing."""
    from app.database import SessionLocal
    from app.models.user import User, UserRole
    from app.models.project import Project, ProjectMember
    from app.models.task import Task, TaskStatus, TaskPriority
    from passlib.context import CryptContext
    from datetime import date, timedelta

    db = SessionLocal()
    pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")

    try:
        # Skip if data already exists
        if db.query(User).count() > 0:
            return {"message": "Database already seeded"}

        # Users
        admin = User(name="Alex Admin", email="admin@demo.com",
                     hashed_password=pwd.hash("admin123"), role=UserRole.admin)
        member1 = User(name="Sam Developer", email="sam@demo.com",
                       hashed_password=pwd.hash("member123"), role=UserRole.member)
        member2 = User(name="Taylor Designer", email="taylor@demo.com",
                       hashed_password=pwd.hash("member123"), role=UserRole.member)

        db.add_all([admin, member1, member2])
        db.commit()
        db.refresh(admin); db.refresh(member1); db.refresh(member2)

        # Projects
        p1 = Project(name="Website Redesign", description="Full redesign of the company website",
                     created_by=admin.id)
        p2 = Project(name="Mobile App v2", description="New version of the mobile application",
                     created_by=admin.id)
        db.add_all([p1, p2])
        db.commit()
        db.refresh(p1); db.refresh(p2)

        # Members
        db.add_all([
            ProjectMember(project_id=p1.id, user_id=admin.id),
            ProjectMember(project_id=p1.id, user_id=member1.id),
            ProjectMember(project_id=p1.id, user_id=member2.id),
            ProjectMember(project_id=p2.id, user_id=admin.id),
            ProjectMember(project_id=p2.id, user_id=member1.id),
        ])
        db.commit()

        # Tasks
        today = date.today()
        tasks = [
            Task(title="Design landing page mockups", project_id=p1.id, assigned_to=member2.id,
                 status=TaskStatus.in_progress, priority=TaskPriority.high,
                 due_date=today + timedelta(days=3)),
            Task(title="Set up CI/CD pipeline", project_id=p1.id, assigned_to=member1.id,
                 status=TaskStatus.pending, priority=TaskPriority.medium,
                 due_date=today + timedelta(days=7)),
            Task(title="Write API documentation", project_id=p1.id, assigned_to=admin.id,
                 status=TaskStatus.completed, priority=TaskPriority.low,
                 due_date=today - timedelta(days=2)),
            Task(title="Fix authentication bug", project_id=p2.id, assigned_to=member1.id,
                 status=TaskStatus.pending, priority=TaskPriority.high,
                 due_date=today - timedelta(days=1)),  # Overdue!
            Task(title="Create onboarding flow", project_id=p2.id, assigned_to=member2.id,
                 status=TaskStatus.in_progress, priority=TaskPriority.medium,
                 due_date=today + timedelta(days=5)),
        ]
        db.add_all(tasks)
        db.commit()

        return {
            "message": "Database seeded successfully",
            "users": [
                {"email": "admin@demo.com", "password": "admin123", "role": "admin"},
                {"email": "sam@demo.com", "password": "member123", "role": "member"},
                {"email": "taylor@demo.com", "password": "member123", "role": "member"},
            ],
        }
    finally:
        db.close()
