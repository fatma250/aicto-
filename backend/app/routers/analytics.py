from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from app.database import get_db
from app.models.stakeholder import Stakeholder
from app.models.project import Project
from app.models.country import Country
from app.models.project_stakeholder import ProjectStakeholder
from datetime import datetime, timezone

router = APIRouter()

@router.get("/overview")
def get_overview(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    total_projects = db.query(Project).filter(Project.status.notin_(['pending', 'rejected'])).count()
    total_stakeholders = db.query(Stakeholder).count()
    total_countries_active = db.query(Project.country_id).distinct().filter(Project.country_id.isnot(None)).count()
    
    ongoing_count = db.query(Project).filter(Project.status.notin_(['pending', 'rejected'])).filter(
        (Project.end_date.is_(None)) | (Project.end_date > now)
    ).count()
    
    completed_count = db.query(Project).filter(Project.status.notin_(['pending', 'rejected'])).filter(
        (Project.end_date.isnot(None)) & (Project.end_date <= now)
    ).count()
    
    return {
        "total_projects": total_projects,
        "total_stakeholders": total_stakeholders,
        "total_countries_active": total_countries_active,
        "ongoing_projects_count": ongoing_count,
        "completed_projects_count": completed_count
    }

@router.get("/map-data")
def get_map_data(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    
    # 1. Basic counts per country
    basic_stats = db.query(
        Country.name,
        Country.code_alpha2,
        func.count(Project.id).label('project_count'),
        func.count(case(( (Project.end_date.is_(None)) | (Project.end_date > now), 1 ))).label('ongoing'),
        func.count(case(( (Project.end_date.isnot(None)) & (Project.end_date <= now), 1 ))).label('completed')
    ).outerjoin(Project, Project.country_id == Country.id)\
     .group_by(Country.name, Country.code_alpha2)\
     .all()

    # 2. Distinct stakeholders per country
    stakeholder_stats = db.query(
        Country.name,
        func.count(func.distinct(Stakeholder.id))
    ).join(Stakeholder, Stakeholder.country_id == Country.id)\
     .group_by(Country.name)\
     .all()
    stakeholder_map = {name: count for name, count in stakeholder_stats}

    # 3. Top sector per country
    sector_stats = db.query(
        Country.name,
        Project.sector,
        func.count(Project.id)
    ).join(Project, Project.country_id == Country.id)\
     .group_by(Country.name, Project.sector)\
     .order_by(Country.name, func.count(Project.id).desc())\
     .all()
    
    top_sector_map = {}
    for name, sector, _ in sector_stats:
        if name not in top_sector_map:
            top_sector_map[name] = sector

    # 4. Top AI technology per country
    tech_stats = db.query(
        Country.name,
        Project.ai_technology,
        func.count(Project.id)
    ).join(Project, Project.country_id == Country.id)\
     .group_by(Country.name, Project.ai_technology)\
     .order_by(Country.name, func.count(Project.id).desc())\
     .all()
    
    top_tech_map = {}
    for name, tech, _ in tech_stats:
        if name not in top_tech_map:
            top_tech_map[name] = tech

    # 5. Sector distribution for charts
    sector_dist = db.query(
        Country.name,
        Project.sector,
        func.count(Project.id)
    ).join(Project, Project.country_id == Country.id)\
     .group_by(Country.name, Project.sector)\
     .all()
    
    country_sector_dist = {}
    for name, sector, count in sector_dist:
        if name not in country_sector_dist: country_sector_dist[name] = []
        country_sector_dist[name].append({"sector": sector, "count": count})

    # Combine everything
    results = []
    for name, code, p_count, ongoing, completed in basic_stats:
        results.append({
            "country": name,
            "code": code,
            "project_count": p_count,
            "stakeholder_count": stakeholder_map.get(name, 0),
            "ongoing_projects": ongoing,
            "completed_projects": completed,
            "top_sector": top_sector_map.get(name, "N/A"),
            "top_ai_technology": top_tech_map.get(name, "N/A"),
            "sector_distribution": country_sector_dist.get(name, [])
        })
    
    return results

@router.get("/projects-by-country")
def get_projects_by_country(db: Session = Depends(get_db)):
    results = db.query(Country.name, func.count(Project.id))\
        .join(Project, Project.country_id == Country.id)\
        .filter(Project.status.notin_(['pending', 'rejected']))\
        .group_by(Country.name)\
        .order_by(func.count(Project.id).desc())\
        .all()
    return [{"country": r[0], "projects": r[1]} for r in results]

@router.get("/projects-by-sector")
def get_projects_by_sector(db: Session = Depends(get_db)):
    results = db.query(Project.sector, func.count(Project.id))\
        .filter(Project.status.notin_(['pending', 'rejected']), Project.sector.isnot(None))\
        .group_by(Project.sector)\
        .order_by(func.count(Project.id).desc())\
        .all()
    return [{"sector": r[0], "count": r[1]} for r in results]

@router.get("/ai-technologies")
def get_ai_technologies(db: Session = Depends(get_db)):
    results = db.query(Project.ai_technology, func.count(Project.id))\
        .filter(Project.status.notin_(['pending', 'rejected']), Project.ai_technology.isnot(None))\
        .group_by(Project.ai_technology)\
        .order_by(func.count(Project.id).desc())\
        .all()
    return [{"technology": r[0], "count": r[1]} for r in results]

@router.get("/stakeholders-by-type")
def get_stakeholders_by_type(db: Session = Depends(get_db)):
    results = db.query(Stakeholder.type, func.count(Stakeholder.id))\
        .filter(Stakeholder.type.isnot(None))\
        .group_by(Stakeholder.type)\
        .order_by(func.count(Stakeholder.id).desc())\
        .all()
    return [{"type": r[0], "count": r[1]} for r in results]

@router.get("/projects-timeline")
def get_projects_timeline(db: Session = Depends(get_db)):
    results = db.query(
        func.extract('year', Project.start_date).label('year'),
        func.count(Project.id)
    ).filter(Project.start_date.isnot(None))\
     .group_by('year')\
     .order_by('year')\
     .all()
    return [{"year": int(r[0]), "projects": r[1]} for r in results]
