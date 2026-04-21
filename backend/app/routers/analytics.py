from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.stakeholder import Stakeholder
from app.models.project import Project
from app.models.resource import Resource

router = APIRouter()

@router.get("/overview")
def get_overview(db: Session = Depends(get_db)):
    return {
        "stakeholders_count": db.query(Stakeholder).count(),
        "projects_count": db.query(Project).count(),
        "resources_count": db.query(Resource).count(),
        "countries_count": db.query(Stakeholder.country).distinct().count()
    }

@router.get("/projects-by-sector")
def get_projects_by_sector(db: Session = Depends(get_db)):
    results = db.query(Project.sector, func.count(Project.id)).group_by(Project.sector).all()
    return [{"sector": r[0], "count": r[1]} for r in results]

@router.get("/projects-by-technology")
def get_projects_by_technology(db: Session = Depends(get_db)):
    results = db.query(Project.technology, func.count(Project.id)).group_by(Project.technology).all()
    return [{"technology": r[0], "count": r[1]} for r in results]

@router.get("/projects-by-country")
def get_projects_by_country(db: Session = Depends(get_db)):
    results = db.query(Project.country, func.count(Project.id)).group_by(Project.country).order_by(func.count(Project.id).desc()).all()
    return [{"country": r[0], "count": r[1]} for r in results]

@router.get("/stakeholders-by-type")
def get_stakeholders_by_type(db: Session = Depends(get_db)):
    results = db.query(Stakeholder.type, func.count(Stakeholder.id)).group_by(Stakeholder.type).all()
    return [{"type": r[0], "count": r[1]} for r in results]

@router.get("/stakeholders-by-country")
def get_stakeholders_by_country(db: Session = Depends(get_db)):
    results = db.query(Stakeholder.country, func.count(Stakeholder.id)).group_by(Stakeholder.country).order_by(func.count(Stakeholder.id).desc()).all()
    return [{"country": r[0], "count": r[1]} for r in results]

@router.get("/resources-by-type")
def get_resources_by_type(db: Session = Depends(get_db)):
    results = db.query(Resource.type, func.count(Resource.id)).group_by(Resource.type).all()
    return [{"type": r[0], "count": r[1]} for r in results]