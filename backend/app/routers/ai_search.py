"""
AI-Powered Semantic Search Router.
Uses Ollama embeddings + pgvector for intelligent search.
"""
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, Dict, Any, List
import logging
import time

from app.database import get_db
from app.services.ollama_service import check_ollama, generate_embedding
from app.services.query_parser import parse_query
from app.services.semantic_search_service import (
    semantic_search_all, search_projects_semantic,
    search_stakeholders_semantic, search_resources_semantic,
    generate_embedding as gen_emb
)
from app.database.vector import is_pgvector_available
from app.models.project import Project
from app.models.stakeholder import Stakeholder
from app.models.resource import Resource
from app.models.country import Country

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/api/ai-search")
def ai_search(
    q: str = Query("", description="Natural language search query"),
    entity: Optional[str] = Query(None, description="Filter: project, stakeholder, resource"),
    country: Optional[str] = Query(None, description="Filter by country"),
    sector: Optional[str] = Query(None, description="Filter by sector"),
    technology: Optional[str] = Query(None, description="Filter by AI technology"),
    date_from: Optional[str] = Query(None, description="Start date (year)"),
    date_to: Optional[str] = Query(None, description="End date (year)"),
    limit: int = Query(10, ge=1, le=50, description="Results per entity type"),
    db: Session = Depends(get_db)
):
    start = time.time()

    if not q or not q.strip():
        return {"query": q, "projects": [], "stakeholders": [], "resources": [],
                "total": 0, "time_ms": 0, "parsed": None}

    filters = parse_query(q)

    if entity:
        filters["entity"] = entity
    if country:
        filters["country"] = country
    if sector:
        filters["sector"] = sector
    if technology:
        filters["technology"] = technology
    if date_from:
        filters["date_from"] = date_from
    if date_to:
        filters["date_to"] = date_to

    results = semantic_search_all(
        db=db,
        query=q,
        filters=filters,
        limit_per_type=limit
    )

    all_results = []
    for entity_type in ["projects", "stakeholders", "resources"]:
        for item in results.get(entity_type, []):
            score = item.pop("_score", 0) if "_score" in item else 0
            all_results.append(item)

    elapsed = int((time.time() - start) * 1000)

    return {
        "query": q,
        "parsed": filters,
        "projects": results.get("projects", []),
        "stakeholders": results.get("stakeholders", []),
        "resources": results.get("resources", []),
        "total": len(all_results),
        "time_ms": elapsed
    }


@router.get("/api/ai-search/status")
def search_status():
    ollama_ok = check_ollama()
    pgv_ok = is_pgvector_available()
    return {
        "ollama_available": ollama_ok,
        "pgvector_available": pgv_ok,
        "using_postgresql": __import__('app.database', fromlist=['using_postgresql']).using_postgresql
    }


@router.get("/api/ai-search/parse")
def parse_search_query(q: str = Query("", description="Natural language query")):
    parsed = parse_query(q)
    return {"original": q, "parsed": parsed}
