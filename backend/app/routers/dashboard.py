"""Dashboard statistics endpoint."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date
from app.database import get_db
from app.models.user import User, UserRole
from app.models.task import Task, TaskStatus
from app.models.project import Project, ProjectMember
from app.schemas.task import DashboardStats
from app.utils.dependencies import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return dashboard statistics based on user role."""
    today = date.today()

    if current_user.role == UserRole.admin:
        # Admin sees all tasks
        tasks_query = db.query(Task)
        projects_count = db.query(Project).count()
        my_tasks = db.query(Task).filter(Task.assigned_to == current_user.id).count()
    else:
        # Member sees only their assigned tasks
        tasks_query = db.query(Task).filter(Task.assigned_to == current_user.id)
        # Count distinct projects the member belongs to
        projects_count = (
            db.query(ProjectMember)
            .filter(ProjectMember.user_id == current_user.id)
            .count()
        )
        my_tasks = tasks_query.count()

    total = tasks_query.count()
    completed = tasks_query.filter(Task.status == TaskStatus.completed).count()
    pending = tasks_query.filter(Task.status == TaskStatus.pending).count()
    in_progress = tasks_query.filter(Task.status == TaskStatus.in_progress).count()
    overdue = tasks_query.filter(
        Task.due_date < today,
        Task.status != TaskStatus.completed,
    ).count()

    return DashboardStats(
        total_tasks=total,
        completed_tasks=completed,
        pending_tasks=pending,
        in_progress_tasks=in_progress,
        overdue_tasks=overdue,
        total_projects=projects_count,
        my_tasks=my_tasks,
    )
