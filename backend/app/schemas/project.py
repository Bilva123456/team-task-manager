"""Pydantic schemas for Project and ProjectMember."""
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.schemas.user import UserBrief


class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None


class ProjectResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    created_by: int
    created_at: datetime
    creator: Optional[UserBrief] = None
    member_count: Optional[int] = 0
    task_count: Optional[int] = 0

    model_config = {"from_attributes": True}


class AddMemberRequest(BaseModel):
    user_id: int


class ProjectMemberResponse(BaseModel):
    id: int
    project_id: int
    user_id: int
    joined_at: datetime
    user: Optional[UserBrief] = None

    model_config = {"from_attributes": True}
