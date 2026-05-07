"""
Task routes with RBAC.
Admin: full CRUD.
Member: view assigned tasks + update status only.
"""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_
from typing import Optional
from datetime import date
from app.database import get_db
from app.models.user import User, UserRole
from app.models.task import Task, TaskStatus, TaskPriority
from app.models.project import Project, ProjectMember
from app.schemas.task import TaskCreate, TaskUpdate, TaskStatusUpdate, TaskResponse
from app.utils.dependencies import get_current_user, require_admin

router = APIRouter(prefix="/tasks", tags=["Tasks"])


def _task_response(task: Task) -> dict:
    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,
        "status": task.status,
        "priority": task.priority,
        "due_date": task.due_date,
        "assigned_to": task.assigned_to,
        "project_id": task.project_id,
        "created_at": task.created_at,
        "assignee": task.assignee,
        "project_name": task.project.name if task.project else None,
    }


def _load_task(task_id: int, db: Session) -> Task:
    task = (
        db.query(Task)
        .options(joinedload(Task.assignee), joinedload(Task.project))
        .filter(Task.id == task_id)
        .first()
    )
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.get("", response_model=list[TaskResponse])
def list_tasks(
    project_id: Optional[int] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    priority: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    List tasks with optional filters.
    Admins see all tasks; members see only their assigned tasks.
    """
    query = (
        db.query(Task)
        .options(joinedload(Task.assignee), joinedload(Task.project))
    )

    # Role-based filtering
    if current_user.role == UserRole.member:
        query = query.filter(Task.assigned_to == current_user.id)

    # Optional filters
    if project_id:
        query = query.filter(Task.project_id == project_id)
    if status_filter:
        try:
            query = query.filter(Task.status == TaskStatus(status_filter))
        except ValueError:
            pass
    if priority:
        try:
            query = query.filter(Task.priority == TaskPriority(priority))
        except ValueError:
            pass
    if search:
        query = query.filter(
            or_(
                Task.title.ilike(f"%{search}%"),
                Task.description.ilike(f"%{search}%"),
            )
        )

    tasks = query.order_by(Task.created_at.desc()).all()
    return [_task_response(t) for t in tasks]


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    data: TaskCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Admin only: create a task inside a project."""
    project = db.query(Project).filter(Project.id == data.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    task = Task(**data.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return _task_response(_load_task(task.id, db))


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = _load_task(task_id, db)

    # Members can only view tasks assigned to them
    if current_user.role == UserRole.member and task.assigned_to != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    return _task_response(task)


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    data: TaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Admin: full update.
    Member: can only update status of their assigned task.
    """
    task = _load_task(task_id, db)

    if current_user.role == UserRole.member:
        # Members can only update status
        if task.assigned_to != current_user.id:
            raise HTTPException(status_code=403, detail="Access denied")
        # Only allow status updates for members
        update_data = data.model_dump(exclude_unset=True)
        allowed = {"status"}
        forbidden = set(update_data.keys()) - allowed
        if forbidden:
            raise HTTPException(
                status_code=403,
                detail=f"Members can only update status. Forbidden fields: {forbidden}",
            )
        if data.status:
            task.status = data.status
    else:
        # Admin can update all fields
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(task, field, value)

    db.commit()
    db.refresh(task)
    return _task_response(_load_task(task_id, db))


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Admin only: delete a task."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
