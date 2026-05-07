"""Pydantic schemas for Task."""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date
from app.models.task import TaskStatus, TaskPriority
from app.schemas.user import UserBrief


class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    status: TaskStatus = TaskStatus.pending
    priority: TaskPriority = TaskPriority.medium
    due_date: Optional[date] = None
    assigned_to: Optional[int] = None
    project_id: int


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    due_date: Optional[date] = None
    assigned_to: Optional[int] = None


class TaskStatusUpdate(BaseModel):
    """Members can only update task status."""
    status: TaskStatus


class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: TaskStatus
    priority: TaskPriority
    due_date: Optional[date]
    assigned_to: Optional[int]
    project_id: int
    created_at: datetime
    assignee: Optional[UserBrief] = None
    project_name: Optional[str] = None

    model_config = {"from_attributes": True}


class DashboardStats(BaseModel):
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    in_progress_tasks: int
    overdue_tasks: int
    total_projects: int
    my_tasks: int
