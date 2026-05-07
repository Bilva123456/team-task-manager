"""
Project routes: CRUD for projects and member management.
Admin: full CRUD. Member: read-only (their projects only).
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models.user import User, UserRole
from app.models.project import Project, ProjectMember
from app.schemas.project import (
    ProjectCreate, ProjectUpdate, ProjectResponse,
    AddMemberRequest, ProjectMemberResponse
)
from app.utils.dependencies import get_current_user, require_admin

router = APIRouter(prefix="/projects", tags=["Projects"])


def _project_response(project: Project, db: Session) -> dict:
    """Build a ProjectResponse dict with computed fields."""
    return {
        "id": project.id,
        "name": project.name,
        "description": project.description,
        "created_by": project.created_by,
        "created_at": project.created_at,
        "creator": project.creator,
        "member_count": len(project.members),
        "task_count": len(project.tasks),
    }


@router.get("", response_model=list[ProjectResponse])
def list_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Admins see all projects.
    Members see only projects they belong to.
    """
    query = (
        db.query(Project)
        .options(
            joinedload(Project.creator),
            joinedload(Project.members),
            joinedload(Project.tasks),
        )
    )

    if current_user.role == UserRole.member:
        # Filter to projects where this user is a member
        member_project_ids = (
            db.query(ProjectMember.project_id)
            .filter(ProjectMember.user_id == current_user.id)
            .subquery()
        )
        query = query.filter(Project.id.in_(member_project_ids))

    projects = query.all()
    return [_project_response(p, db) for p in projects]


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    data: ProjectCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Admin only: create a new project."""
    project = Project(
        name=data.name,
        description=data.description,
        created_by=current_user.id,
    )
    db.add(project)
    db.commit()
    db.refresh(project)

    # Auto-add creator as member
    membership = ProjectMember(project_id=project.id, user_id=current_user.id)
    db.add(membership)
    db.commit()

    # Reload with relationships
    project = (
        db.query(Project)
        .options(joinedload(Project.creator), joinedload(Project.members), joinedload(Project.tasks))
        .filter(Project.id == project.id)
        .first()
    )
    return _project_response(project, db)


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a single project by ID."""
    project = (
        db.query(Project)
        .options(joinedload(Project.creator), joinedload(Project.members), joinedload(Project.tasks))
        .filter(Project.id == project_id)
        .first()
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Members can only see their own projects
    if current_user.role == UserRole.member:
        is_member = db.query(ProjectMember).filter(
            ProjectMember.project_id == project_id,
            ProjectMember.user_id == current_user.id
        ).first()
        if not is_member:
            raise HTTPException(status_code=403, detail="Access denied")

    return _project_response(project, db)


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    data: ProjectUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Admin only: update a project."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if data.name is not None:
        project.name = data.name
    if data.description is not None:
        project.description = data.description

    db.commit()
    db.refresh(project)

    project = (
        db.query(Project)
        .options(joinedload(Project.creator), joinedload(Project.members), joinedload(Project.tasks))
        .filter(Project.id == project.id)
        .first()
    )
    return _project_response(project, db)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Admin only: delete a project and all its tasks."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(project)
    db.commit()


# ── Member management ─────────────────────────────────────────────────────────

@router.post("/{project_id}/members", response_model=ProjectMemberResponse, status_code=201)
def add_member(
    project_id: int,
    data: AddMemberRequest,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Admin only: add a user to a project."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    user = db.query(User).filter(User.id == data.user_id).first()  # noqa: imported above
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    existing = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == data.user_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already a member")

    membership = ProjectMember(project_id=project_id, user_id=data.user_id)
    db.add(membership)
    db.commit()
    db.refresh(membership)
    return membership


@router.get("/{project_id}/members", response_model=list[ProjectMemberResponse])
def list_members(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List members of a project."""
    members = (
        db.query(ProjectMember)
        .options(joinedload(ProjectMember.user))
        .filter(ProjectMember.project_id == project_id)
        .all()
    )
    return members


@router.delete("/{project_id}/members/{user_id}", status_code=204)
def remove_member(
    project_id: int,
    user_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Admin only: remove a member from a project."""
    membership = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == user_id,
    ).first()
    if not membership:
        raise HTTPException(status_code=404, detail="Member not found")
    db.delete(membership)
    db.commit()
