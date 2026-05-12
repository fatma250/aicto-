"""
Semantic search service using PostgreSQL pgvector.
Falls back to in-memory cosine similarity on SQLite.
"""
import json
import logging
import numpy as np
from typing import List, Optional, Dict, Any
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import using_postgresql
from app.database.vector import is_pgvector_available, VECTOR_DIMENSION, cosine_distance
from app.models.project import Project
from app.models.stakeholder import Stakeholder
from app.models.resource import Resource
from app.models.country import Country
from app.services.ollama_service import generate_embedding, check_ollama

logger = logging.getLogger(__name__)


def _cosine_sim(a: List[float], b: List[float]) -> float:
    a = np.array(a, dtype=np.float32)
    b = np.array(b, dtype=np.float32)
    norm = np.linalg.norm(a) * np.linalg.norm(b)
    if norm == 0:
        return 0.0
    return float(np.dot(a, b) / norm)


def _parse_embedding(emb) -> Optional[List[float]]:
    if emb is None:
        return None
    if isinstance(emb, list):
        return emb
    if isinstance(emb, str):
        try:
            return json.loads(emb)
        except (json.JSONDecodeError, TypeError):
            return None
    if hasattr(emb, '__iter__'):
        try:
            return list(emb)
        except Exception:
            return None
    return None


def search_projects_semantic(
    db: Session,
    query_embedding: List[float],
    filters: Optional[Dict[str, Any]] = None,
    limit: int = 20
) -> List[Dict[str, Any]]:
    if is_pgvector_available():
        return _search_projects_pgvector(db, query_embedding, filters, limit)
    return _search_projects_fallback(db, query_embedding, filters, limit)


def search_stakeholders_semantic(
    db: Session,
    query_embedding: List[float],
    filters: Optional[Dict[str, Any]] = None,
    limit: int = 20
) -> List[Dict[str, Any]]:
    if is_pgvector_available():
        return _search_stakeholders_pgvector(db, query_embedding, filters, limit)
    return _search_stakeholders_fallback(db, query_embedding, filters, limit)


def search_resources_semantic(
    db: Session,
    query_embedding: List[float],
    filters: Optional[Dict[str, Any]] = None,
    limit: int = 20
) -> List[Dict[str, Any]]:
    if is_pgvector_available():
        return _search_resources_pgvector(db, query_embedding, filters, limit)
    return _search_resources_fallback(db, query_embedding, filters, limit)


def _apply_filters(query, model, filters: Optional[Dict[str, Any]]):
    if not filters:
        return query
    if filters.get("country"):
        try:
            from app.models.country import Country
            query = query.join(Country, model.country_id == Country.id).filter(
                Country.name.ilike(f"%{filters['country']}%")
            )
        except Exception:
            if hasattr(model, 'country'):
                query = query.filter(model.country.ilike(f"%{filters['country']}%"))
    if filters.get("sector") and hasattr(model, 'sector'):
        query = query.filter(model.sector.ilike(f"%{filters['sector']}%"))
    if filters.get("technology") and hasattr(model, 'ai_technology'):
        query = query.filter(model.ai_technology.ilike(f"%{filters['technology']}%"))
    if filters.get("date_from") and hasattr(model, 'start_date'):
        query = query.filter(model.start_date >= f"{filters['date_from']}-01-01")
    if filters.get("date_to") and hasattr(model, 'end_date'):
        query = query.filter(model.end_date <= f"{filters['date_to']}-12-31")
    return query


def _search_projects_pgvector(db, query_emb, filters, limit):
    query = db.query(Project).filter(
        Project.embedding.isnot(None),
        Project.status.notin_(['pending', 'rejected'])
    )
    query = _apply_filters(query, Project, filters)
    try:
        from pgvector.sqlalchemy import Vector
        emb_str = f"[{','.join(str(x) for x in query_emb)}]"
        order = Project.embedding.cosine_distance(emb_str)
        results = query.order_by(order).limit(limit).all()
    except Exception as e:
        logger.warning(f"pgvector search failed: {e}, using fallback")
        return _search_projects_fallback(db, query_emb, filters, limit)

    return [_format_project(p) for p in results]


def _search_stakeholders_pgvector(db, query_emb, filters, limit):
    query = db.query(Stakeholder).filter(Stakeholder.embedding.isnot(None))
    query = _apply_filters(query, Stakeholder, filters)
    try:
        from pgvector.sqlalchemy import Vector
        emb_str = f"[{','.join(str(x) for x in query_emb)}]"
        order = Stakeholder.embedding.cosine_distance(emb_str)
        results = query.order_by(order).limit(limit).all()
    except Exception as e:
        logger.warning(f"pgvector search failed: {e}, using fallback")
        return _search_stakeholders_fallback(db, query_emb, filters, limit)
    return [_format_stakeholder(s) for s in results]


def _search_resources_pgvector(db, query_emb, filters, limit):
    query = db.query(Resource).filter(Resource.embedding.isnot(None))
    query = _apply_filters(query, Resource, filters)
    try:
        from pgvector.sqlalchemy import Vector
        emb_str = f"[{','.join(str(x) for x in query_emb)}]"
        order = Resource.embedding.cosine_distance(emb_str)
        results = query.order_by(order).limit(limit).all()
    except Exception as e:
        logger.warning(f"pgvector search failed: {e}, using fallback")
        return _search_resources_fallback(db, query_emb, filters, limit)
    return [_format_resource(r) for r in results]


def _search_projects_fallback(db, query_emb, filters, limit):
    query = db.query(Project).filter(Project.status.notin_(['pending', 'rejected']))
    query = _apply_filters(query, Project, filters)
    all_results = query.all()
    scored = []
    for p in all_results:
        emb = _parse_embedding(p.embedding)
        if emb:
            score = _cosine_sim(query_emb, emb)
        else:
            score = 0
        item = _format_project(p)
        item["_score"] = score
        scored.append(item)
    scored.sort(key=lambda x: x["_score"], reverse=True)
    return scored[:limit]


def _search_stakeholders_fallback(db, query_emb, filters, limit):
    query = db.query(Stakeholder)
    query = _apply_filters(query, Stakeholder, filters)
    all_results = query.all()
    scored = []
    for s in all_results:
        emb = _parse_embedding(s.embedding)
        if emb:
            score = _cosine_sim(query_emb, emb)
        else:
            score = 0
        item = _format_stakeholder(s)
        item["_score"] = score
        scored.append(item)
    scored.sort(key=lambda x: x["_score"], reverse=True)
    return scored[:limit]


def _search_resources_fallback(db, query_emb, filters, limit):
    query = db.query(Resource)
    query = _apply_filters(query, Resource, filters)
    all_results = query.all()
    scored = []
    for r in all_results:
        emb = _parse_embedding(r.embedding)
        if emb:
            score = _cosine_sim(query_emb, emb)
        else:
            score = 0
        item = _format_resource(r)
        item["_score"] = score
        scored.append(item)
    scored.sort(key=lambda x: x["_score"], reverse=True)
    return scored[:limit]


def _format_project(p: Project) -> Dict[str, Any]:
    stakeholders = []
    for assoc in p.stakeholder_associations:
        if assoc.stakeholder:
            stakeholders.append(assoc.stakeholder.name)
    country_name = p.country.name if p.country else None
    return {
        "id": p.id, "title": p.title, "description": p.description,
        "sector": p.sector, "ai_technology": p.ai_technology,
        "country": country_name, "country_id": p.country_id,
        "status": p.status, "start_date": str(p.start_date) if p.start_date else None,
        "end_date": str(p.end_date) if p.end_date else None,
        "sdg_alignment": p.sdg_alignment, "stakeholders": stakeholders,
        "created_at": str(p.created_at) if p.created_at else None,
        "entity_type": "project"
    }


def _format_stakeholder(s: Stakeholder) -> Dict[str, Any]:
    return {
        "id": s.id, "name": s.name, "description": s.description,
        "type": s.type, "country": s.country, "country_id": s.country_id,
        "city": s.city, "website": s.website,
        "created_at": str(s.created_at) if s.created_at else None,
        "entity_type": "stakeholder"
    }


def _format_resource(r: Resource) -> Dict[str, Any]:
    return {
        "id": r.id, "title": r.title, "description": r.description,
        "type": r.type, "category": r.category, "language": r.language,
        "author": r.author, "publisher": r.publisher,
        "publication_date": str(r.publication_date) if r.publication_date else None,
        "created_at": str(r.created_at) if r.created_at else None,
        "entity_type": "resource"
    }


def semantic_search_all(
    db: Session,
    query: str,
    filters: Optional[Dict[str, Any]] = None,
    limit_per_type: int = 10
) -> Dict[str, List]:
    check_ollama()
    query_embedding = generate_embedding(query)
    
    if query_embedding is None:
        logger.info(f"Ollama embedding failed or unavailable. Falling back to keyword search for: {query}")
        try:
            from app.services.search_service import search_db
            return search_db(
                query=query,
                db=db,
                entity_type=filters.get("entity") if filters else None,
                country=filters.get("country") if filters else None,
                sector=filters.get("sector") if filters else None,
                ai_technology=filters.get("technology") if filters else None,
                limit=limit_per_type
            )
        except Exception as e:
            logger.error(f"Fallback keyword search failed: {e}")
            return {"projects": [], "stakeholders": [], "resources": []}

    entity = filters.get("entity") if filters else None

    results = {}
    if entity is None or entity == "project":
        results["projects"] = search_projects_semantic(db, query_embedding, filters, limit_per_type)
    if entity is None or entity == "stakeholder":
        results["stakeholders"] = search_stakeholders_semantic(db, query_embedding, filters, limit_per_type)
    if entity is None or entity == "resource":
        results["resources"] = search_resources_semantic(db, query_embedding, filters, limit_per_type)

    return results
