from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.project import Project
from app.models.country import Country
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse

router = APIRouter()

@router.get("/", response_model=List[ProjectResponse])
def get_projects(
    skip: int = 0, 
    limit: int = 100,
    search: str = None,
    sector: str = None,
    technology: str = None,
    country_id: int = None,
    db: Session = Depends(get_db)
):
    query = db.query(Project)
    
    if search:
        query = query.filter(
            (Project.title.contains(search)) | 
            (Project.description.contains(search))
        )
    if sector and sector != "All":
        query = query.filter(Project.sector == sector)
    if technology and technology != "All":
        query = query.filter(Project.technology == technology)
    if country_id and country_id != "All":
        query = query.filter(Project.country_id == country_id)
    
    return query.offset(skip).limit(limit).all()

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

@router.get("/stats/count")
def get_project_count(db: Session = Depends(get_db)):
    return {"count": db.query(Project).count()}

@router.get("/stats/by-sector")
def get_projects_by_sector(db: Session = Depends(get_db)):
    from sqlalchemy import func
    results = db.query(Project.sector, func.count(Project.id)).group_by(Project.sector).all()
    return [{"sector": r[0], "count": r[1]} for r in results]

@router.get("/stats/by-technology")
def get_projects_by_technology(db: Session = Depends(get_db)):
    from sqlalchemy import func
    results = db.query(Project.technology, func.count(Project.id)).group_by(Project.technology).all()
    return [{"technology": r[0], "count": r[1]} for r in results]

@router.get("/stats/by-country")
def get_projects_by_country(db: Session = Depends(get_db)):
    from sqlalchemy import func
    results = db.query(
        Country.country,
        Country.region,
        func.count(Project.id)
    ).join(Project, Project.country_id == Country.id).group_by(Country.country, Country.region).all()
    return [{"country": r[0], "region": r[1], "count": r[2]} for r in results]
