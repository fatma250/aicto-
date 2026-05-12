import os
import re
import httpx
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.project import Project
from app.models.stakeholder import Stakeholder
from app.models.country import Country
from app.models.project_stakeholder import ProjectStakeholder
from datetime import datetime, timezone

OLLAMA_API_URL = os.getenv("OLLAMA_API_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2")

SYSTEM_PROMPT = (
    "You are an AI assistant for the Arab AI Repository, a platform that tracks AI projects, "
    "stakeholders, and initiatives across 22 Arab nations. "
    "Answer clearly and concisely using the provided database results. "
    "If the results contain data, summarize them in a helpful natural language response. "
    "If no results exist, say you could not find matching data. "
    "Keep responses under 4 sentences unless the user asks for details."
)


def detect_intent(question: str) -> dict:
    q = question.lower().strip()

    sectors = ['health', 'education', 'edutech', 'agriculture', 'agritech', 'finance',
               'transportation', 'energy', 'environment', 'security', 'govtech',
               'smart cities', 'climate']
    techs = ['nlp', 'computer vision', 'robotics', 'machine learning', 'deep learning',
             'speech recognition', 'vision']
    types_map = {
        'startup': ['startup', 'startups'],
        'university': ['university', 'universities'],
        'ngo': ['ngo', 'ngos', 'non-profit'],
        'government': ['government', 'governmental'],
        'company': ['company', 'companies'],
        'lab': ['lab', 'research lab', 'laboratory'],
    }

    found_sector = next((s for s in sectors if s in q), None)
    found_tech = next((t for t in techs if t in q), None)
    found_type = next((k for k, v in types_map.items() if any(x in q for x in v)), None)

    countries = ['tunisia', 'algeria', 'morocco', 'egypt', 'uae', 'saudi arabia',
                 'qatar', 'oman', 'bahrain', 'kuwait', 'lebanon', 'jordan', 'iraq',
                 'syria', 'palestine', 'yemen', 'libya', 'mauritania', 'sudan',
                 'djibouti', 'comoros', 'somali']
    found_country = next((c for c in countries if c in q), None)

    if any(w in q for w in ['most active', 'top country', 'leading country', 'which country']):
        return {'intent': 'analytics_query', 'subtype': 'most_active_country'}
    if any(w in q for w in ['most projects', 'top sector', 'leading sector', 'which sector']):
        return {'intent': 'analytics_query', 'subtype': 'most_active_sector'}
    if any(w in q for w in ['overview', 'summary', 'stats', 'statistics', 'how many']):
        return {'intent': 'analytics_query', 'subtype': 'overview'}

    if found_tech and found_country:
        return {'intent': 'search_projects', 'sector': None, 'technology': found_tech, 'country': found_country}
    if found_tech:
        return {'intent': 'search_projects', 'sector': None, 'technology': found_tech, 'country': None}
    if found_sector and found_country:
        return {'intent': 'search_projects', 'sector': found_sector, 'technology': None, 'country': found_country}
    if found_sector:
        return {'intent': 'search_projects', 'sector': found_sector, 'technology': None, 'country': None}
    if found_country and ('project' in q or 'initiative' in q):
        return {'intent': 'search_projects', 'sector': None, 'technology': None, 'country': found_country}

    if found_type and found_country:
        return {'intent': 'search_stakeholders', 'type': found_type, 'country': found_country}
    if found_type:
        return {'intent': 'search_stakeholders', 'type': found_type, 'country': None}
    if found_country and ('stakeholder' in q or 'actor' in q or 'organization' in q):
        return {'intent': 'search_stakeholders', 'type': None, 'country': found_country}
    if found_country:
        return {'intent': 'search_projects', 'sector': None, 'technology': None, 'country': found_country}

    if 'project' in q or 'initiative' in q:
        return {'intent': 'search_projects', 'sector': None, 'technology': None, 'country': None}
    if 'stakeholder' in q or 'organization' in q or 'actor' in q:
        return {'intent': 'search_stakeholders', 'type': None, 'country': None}

    return {'intent': 'analytics_query', 'subtype': 'overview'}


def query_projects(db: Session, sector=None, technology=None, country=None, limit=10):
    query = db.query(Project).filter(Project.status.notin_(['pending', 'rejected']))

    if sector:
        pattern = f'%{sector}%'
        query = query.filter(Project.sector.ilike(pattern))
    if technology:
        pattern = f'%{technology}%'
        query = query.filter(Project.ai_technology.ilike(pattern))
    if country:
        query = query.join(Country).filter(func.lower(Country.name) == country.lower())

    return query.order_by(Project.submitted_at.desc()).limit(limit).all()


def query_stakeholders(db: Session, stakeholder_type=None, country=None, limit=10):
    query = db.query(Stakeholder)

    if stakeholder_type:
        query = query.filter(func.lower(Stakeholder.type) == stakeholder_type.lower())
    if country:
        query = query.filter(func.lower(Stakeholder.country) == country.lower())

    return query.order_by(Stakeholder.name).limit(limit).all()


def query_analytics(db: Session, subtype: str):
    if subtype == 'most_active_country':
        result = (
            db.query(Country.name, func.count(Project.id).label('count'))
            .join(Project, Project.country_id == Country.id)
            .filter(Project.status.notin_(['pending', 'rejected']))
            .group_by(Country.name)
            .order_by(func.count(Project.id).desc())
            .limit(5)
            .all()
        )
        return [{'country': r[0], 'project_count': r[1]} for r in result]

    if subtype == 'most_active_sector':
        result = (
            db.query(Project.sector, func.count(Project.id).label('count'))
            .filter(Project.status.notin_(['pending', 'rejected']), Project.sector.isnot(None))
            .group_by(Project.sector)
            .order_by(func.count(Project.id).desc())
            .limit(5)
            .all()
        )
        return [{'sector': r[0], 'project_count': r[1]} for r in result]

    total_projects = db.query(Project).filter(Project.status.notin_(['pending', 'rejected'])).count()
    total_stakeholders = db.query(Stakeholder).count()
    total_countries = (
        db.query(Country.id)
        .join(Project, Project.country_id == Country.id)
        .filter(Project.status.notin_(['pending', 'rejected']))
        .distinct()
        .count()
    )
    sector_counts = (
        db.query(Project.sector, func.count(Project.id).label('count'))
        .filter(Project.status.notin_(['pending', 'rejected']), Project.sector.isnot(None))
        .group_by(Project.sector)
        .order_by(func.count(Project.id).desc())
        .limit(5)
        .all()
    )
    return {
        'total_projects': total_projects,
        'total_stakeholders': total_stakeholders,
        'total_countries': total_countries,
        'top_sectors': [{'sector': r[0], 'count': r[1]} for r in sector_counts],
    }


def format_results_for_prompt(intent: str, data) -> str:
    if not data or (isinstance(data, list) and len(data) == 0):
        return "No matching records were found in the database."

    if intent == 'search_projects':
        lines = [f"- {p.title} (Sector: {p.sector or 'N/A'}, Technology: {p.ai_technology or 'N/A'})" for p in data]
        return f"Found {len(data)} project(s):\n" + "\n".join(lines)

    if intent == 'search_stakeholders':
        lines = [f"- {s.name} (Type: {s.type}, Country: {s.country or 'N/A'})" for s in data]
        return f"Found {len(data)} stakeholder(s):\n" + "\n".join(lines)

    if intent == 'analytics_query':
        if isinstance(data, list):
            if 'country' in data[0]:
                lines = [f"{r['country']}: {r['project_count']} project(s)" for r in data]
                return "Most active countries:\n" + "\n".join(lines)
            if 'sector' in data[0] and 'project_count' in data[0]:
                lines = [f"{r['sector']}: {r['project_count']} project(s)" for r in data]
                return "Sectors by project count:\n" + "\n".join(lines)
        if isinstance(data, dict):
            sectors_str = ", ".join(f"{s['sector']} ({s['count']})" for s in data.get('top_sectors', []))
            return (
                f"Total approved projects: {data['total_projects']}, "
                f"Total stakeholders: {data['total_stakeholders']}, "
                f"Active countries: {data['total_countries']}. "
                f"Top sectors: {sectors_str}."
            )

    return str(data)


async def call_ollama(question: str, context: str) -> str:
    prompt = f"{SYSTEM_PROMPT}\n\nUser question: {question}\n\nDatabase results:\n{context}\n\nProvide a helpful answer based on the data above."

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                f"{OLLAMA_API_URL}/api/generate",
                json={
                    "model": OLLAMA_MODEL,
                    "prompt": prompt,
                    "stream": False,
                },
            )
            if resp.status_code == 200:
                return resp.json().get("response", "").strip()
            return f"I found data but could not generate a summary (Ollama error: {resp.status_code})."
    except Exception as e:
        return f"I found data but could not reach the AI model ({str(e)}). Displaying raw results below."
