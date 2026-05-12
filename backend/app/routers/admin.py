from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.project import Project
from app.models.notification import Notification
from app.schemas.project import ProjectResponse
from datetime import datetime, timezone

router = APIRouter()

@router.get("/projects/pending", response_model=List[ProjectResponse])
def get_pending_projects(db: Session = Depends(get_db)):
    return db.query(Project).filter(Project.status == "pending").all()

@router.get("/stats")
def get_admin_stats(db: Session = Depends(get_db)):
    return {
        "pending": db.query(Project).filter(Project.status == "pending").count(),
        "approved": db.query(Project).filter(Project.status == "approved").count(),
        "rejected": db.query(Project).filter(Project.status == "rejected").count(),
        "total": db.query(Project).count()
    }

@router.put("/projects/{id}/approve", response_model=ProjectResponse)
def approve_project(id: int, admin_id: int = Body(1, embed=True), db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    project.status = "approved"
    project.reviewed_at = datetime.now(timezone.utc)
    project.reviewed_by = admin_id
    
    notification = Notification(
        user_id=project.user_id,
        type="project_approved",
        title="Project Approved",
        message=f"Your project \"{project.title}\" has been approved and published!",
        project_id=project.id,
        action_url="/profile"
    )
    db.add(notification)
    
    db.commit()
    db.refresh(project)
    return project

@router.put("/projects/{id}/reject", response_model=ProjectResponse)
def reject_project(
    id: int, 
    reason: str = Body(..., embed=True), 
    admin_id: int = Body(1, embed=True), 
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(Project.id == id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    project.status = "rejected"
    project.rejection_reason = reason
    project.reviewed_at = datetime.now(timezone.utc)
    project.reviewed_by = admin_id
    
    notification = Notification(
        user_id=project.user_id,
        type="project_rejected",
        title="Project Rejected",
        message=f"Your project \"{project.title}\" has been rejected. Reason: {reason}",
        project_id=project.id,
        action_url="/profile"
    )
    db.add(notification)
    
    db.commit()
    db.refresh(project)
    return project
