from fastapi import APIRouter, Depends, HTTPException, File, UploadFile
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import uuid
import shutil
from datetime import datetime, timezone
from app.database import get_db
from app.models.project import Project
from app.models.document import ProjectDocument
from app.models.stakeholder import Stakeholder
from app.models.project_stakeholder import ProjectStakeholder
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse

from app.models.country import Country

router = APIRouter()

UPLOAD_DIR = "uploads/projects"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("/user/{user_id}", response_model=List[ProjectResponse])
def get_user_projects(user_id: int, db: Session = Depends(get_db)):
    return db.query(Project).filter(
        Project.user_id == user_id
    ).order_by(Project.submitted_at.desc()).all()


@router.get("/", response_model=List[ProjectResponse])
def get_projects(
    country: Optional[str] = None,
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db)
):
    # Return projects that are approved or in a valid implementation status
    # Exclude only 'pending' and 'rejected'
    query = db.query(Project).filter(Project.status.notin_(['pending', 'rejected']))
    
    if country:
        query = query.join(Country).filter(Country.name == country)
        
    return query.offset(skip).limit(limit).all()

@router.post("/submit", response_model=ProjectResponse)
def submit_project(project: ProjectCreate, db: Session = Depends(get_db)):
    # Force status to pending during submission
    project_data = project.model_dump()
    project_data["status"] = "pending"
    project_data["submitted_at"] = datetime.now(timezone.utc)
    
    db_project = Project(**project_data)
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

@router.post("/{project_id}/documents")
async def upload_project_documents(
    project_id: int,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    saved_docs = []
    for file in files:
        # Generate unique filename
        file_ext = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Create document record
        db_doc = ProjectDocument(
            project_id=project_id,
            filename=unique_filename,
            original_filename=file.filename,
            file_path=file_path,
            file_url=f"/uploads/projects/{unique_filename}",
            file_size=os.path.getsize(file_path),
            mime_type=file.content_type,
            uploaded_by=project.user_id
        )
        db.add(db_doc)
        saved_docs.append(db_doc)
    
    db.commit()
    return {"message": f"{len(saved_docs)} files uploaded successfully"}

@router.get("/{id}", response_model=ProjectResponse)
def get_project(id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.post("/", response_model=ProjectResponse)
def create_project(project: ProjectCreate, db: Session = Depends(get_db)):
    db_project = Project(**project.model_dump())
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

@router.put("/{id}", response_model=ProjectResponse)
def update_project(id: int, project: ProjectUpdate, db: Session = Depends(get_db)):
    db_project = db.query(Project).filter(Project.id == id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    update_data = project.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_project, field, value)
    
    db.commit()
    db.refresh(db_project)
    return db_project

@router.delete("/{id}")
def delete_project(id: int, db: Session = Depends(get_db)):
    db_project = db.query(Project).filter(Project.id == id).first()
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    db.delete(db_project)
    db.commit()
    return {"message": "Project deleted successfully"}

@router.get("/{id}/details")
def get_project_details(id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Format project data
    project_data = project.to_dict()
    # Add country name if available
    if project.country:
        project_data["country_name"] = project.country.name
    
    # Format stakeholders data
    stakeholders = []
    for assoc in project.stakeholder_associations:
        s_dict = assoc.stakeholder.to_dict()
        s_dict["role"] = assoc.role
        stakeholders.append(s_dict)
    
    return {
        "project": project_data,
        "stakeholders": stakeholders
    }

# --- Relationship Management ---

@router.post("/{project_id}/stakeholders/{stakeholder_id}")
def link_stakeholder_to_project(
    project_id: int, 
    stakeholder_id: int, 
    role: str = "partner", 
    db: Session = Depends(get_db)
):
    # 1. Verify existence
    project = db.query(Project).filter(Project.id == project_id).first()
    stakeholder = db.query(Stakeholder).filter(Stakeholder.id == stakeholder_id).first()
    
    if not project or not stakeholder:
        raise HTTPException(status_code=404, detail="Project or Stakeholder not found")
    
    # 2. Prevent duplicates
    existing = db.query(ProjectStakeholder).filter(
        ProjectStakeholder.project_id == project_id,
        ProjectStakeholder.stakeholder_id == stakeholder_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Stakeholder already linked to this project")
    
    # 3. Create link
    new_link = ProjectStakeholder(
        project_id=project_id,
        stakeholder_id=stakeholder_id,
        role=role
    )
    db.add(new_link)
    db.commit()
    
    return {"message": "Stakeholder linked successfully", "role": role}

@router.delete("/{project_id}/stakeholders/{stakeholder_id}")
def unlink_stakeholder_from_project(
    project_id: int, 
    stakeholder_id: int, 
    db: Session = Depends(get_db)
):
    link = db.query(ProjectStakeholder).filter(
        ProjectStakeholder.project_id == project_id,
        ProjectStakeholder.stakeholder_id == stakeholder_id
    ).first()
    
    if not link:
        raise HTTPException(status_code=404, detail="Relationship not found")
    
    db.delete(link)
    db.commit()
    
    return {"message": "Stakeholder unlinked successfully"}

@router.get("/{id}/stakeholders")
def get_project_stakeholders(id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    results = []
    for assoc in project.stakeholder_associations:
        stakeholder_dict = assoc.stakeholder.to_dict()
        stakeholder_dict["role"] = assoc.role
        results.append(stakeholder_dict)
    
    return results
