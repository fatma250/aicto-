"""
AI Query Parser using Ollama LLM.
Transforms natural language queries into structured search filters.
"""
import json
import logging
import re
from typing import Optional, Dict, Any

from app.services.ollama_service import ask_llm

logger = logging.getLogger(__name__)

QUERY_PARSER_SYSTEM_PROMPT = """You are a query parser for an AI project repository.
Extract structured filters from natural language search queries.
Return ONLY valid JSON with NO extra text.

Available fields:
- "entity": one of "project", "stakeholder", "resource", or null for any
- "country": country name or null (recognize Arab countries: Tunisia, Algeria, Morocco, Egypt, UAE, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, Lebanon, Jordan, Iraq, Syria, Palestine, Yemen, Libya, Mauritania, Sudan, Somalia, Djibouti, Comoros. Also recognize regions like "North Africa", "Gulf", "Levant", "Maghreb")
- "sector": sector name or null (e.g., Healthcare, Education, Agriculture, Finance, Smart City, Cybersecurity, Energy, Transport)
- "technology": AI technology or null (e.g., Computer Vision, NLP, Machine Learning, Deep Learning, Robotics, LLM, Generative AI, Chatbot)
- "date_from": year string like "2021" or null
- "date_to": year string like "2023" or null
- "keywords": remaining search keywords as string

Examples:
Q: "AI healthcare projects in Tunisia after 2021"
{"entity": "project", "country": "Tunisia", "sector": "Healthcare", "technology": null, "date_from": "2021", "date_to": null, "keywords": "AI"}

Q: "Computer vision startups in UAE"
{"entity": "stakeholder", "country": "United Arab Emirates", "sector": null, "technology": "Computer Vision", "date_from": null, "date_to": null, "keywords": "startups"}

Q: "Datasets for agriculture AI"
{"entity": "resource", "country": null, "sector": "Agriculture", "technology": "AI", "date_from": null, "date_to": null, "keywords": "datasets"}

Q: "Projects related to climate change"
{"entity": "project", "country": null, "sector": "Environment", "technology": null, "date_from": null, "date_to": null, "keywords": "climate change"}

Q: "Who works on smart cities?"
{"entity": "stakeholder", "country": null, "sector": "Smart City", "technology": null, "date_from": null, "date_to": null, "keywords": "smart cities"}

Q: "AI education after 2021"
{"entity": null, "country": null, "sector": "Education", "technology": "AI", "date_from": "2021", "date_to": null, "keywords": "education"}

Q: "North Africa AI projects"
{"entity": "project", "country": "North Africa", "sector": null, "technology": "AI", "date_from": null, "date_to": null, "keywords": ""}

IMPORTANT: Respond with ONLY the JSON object, no other text."""

FALLBACK_COUNTRIES = [
    "tunisia", "algeria", "morocco", "egypt", "uae", "united arab emirates",
    "saudi arabia", "saudi", "qatar", "oman", "bahrain", "kuwait",
    "lebanon", "jordan", "iraq", "syria", "palestine", "yemen",
    "libya", "mauritania", "sudan", "somalia", "djibouti", "comoros"
]

FALLBACK_SECTORS = [
    "health", "healthcare", "education", "edutech", "agriculture", "agritech",
    "finance", "fintech", "transport", "logistics", "energy", "smart city",
    "smart cities", "government", "govtech", "cybersecurity", "security",
    "retail", "manufacturing", "media", "environment", "climate", "legal"
]

FALLBACK_TECHNOLOGIES = [
    "computer vision", "vision", "image recognition", "nlp", "natural language",
    "machine learning", "deep learning", "reinforcement learning",
    "robotics", "autonomous", "chatbot", "conversational ai",
    "generative ai", "llm", "large language model", "predictive analytics",
    "speech recognition", "data mining", "pattern recognition"
]

ENTITY_KEYWORDS = {
    "project": ["project", "projects", "initiative", "initiatives"],
    "stakeholder": ["stakeholder", "stakeholders", "organization", "organizations", "who"],
    "resource": ["resource", "resources", "dataset", "datasets", "document", "documents"]
}

COUNTRY_MAP = {
    "uae": "United Arab Emirates", "saudi": "Saudi Arabia",
    "north africa": "North Africa", "gulf": "Gulf",
    "levant": "Levant", "maghreb": "Maghreb"
}

SECTOR_MAP = {
    "health": "Healthcare", "healthcare": "Healthcare",
    "education": "Education", "edutech": "Education",
    "agriculture": "Agriculture", "agritech": "Agriculture",
    "finance": "Finance", "fintech": "Finance",
    "smart city": "Smart City", "smart cities": "Smart City",
    "cybersecurity": "Cybersecurity", "security": "Cybersecurity",
    "environment": "Environment", "climate": "Environment",
    "energy": "Energy", "transport": "Transport",
    "government": "Government"
}

TECH_MAP = {
    "computer vision": "Computer Vision", "vision": "Computer Vision",
    "nlp": "NLP", "natural language": "NLP",
    "machine learning": "Machine Learning", "deep learning": "Deep Learning",
    "llm": "LLM", "large language model": "LLM",
    "generative ai": "Generative AI",
    "chatbot": "Chatbot", "conversational ai": "Chatbot",
    "robotics": "Robotics", "autonomous": "Autonomous Systems",
    "predictive analytics": "Predictive Analytics",
    "speech recognition": "Speech Recognition"
}


def parse_query(query: str) -> Dict[str, Any]:
    if not query or not query.strip():
        return {"entity": None, "country": None, "sector": None,
                "technology": None, "date_from": None, "date_to": None,
                "keywords": ""}

    llm_result = None
    try:
        llm_response = ask_llm(
            prompt=query.strip(),
            system_prompt=QUERY_PARSER_SYSTEM_PROMPT,
            format_json=True
        )
        if llm_response:
            llm_result = _parse_llm_json(llm_response)
    except Exception as e:
        logger.warning(f"LLM query parsing failed: {e}")

    if llm_result and llm_result.get("entity") is not None:
        logger.info(f"LLM parsed: {llm_result}")
        return llm_result

    return _fallback_parse(query)


def _parse_llm_json(text: str) -> Optional[dict]:
    text = text.strip()
    if text.startswith("```"):
        text = text.split("```")[1]
        if text.startswith("json"):
            text = text[4:]
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        try:
            match = re.search(r'\{.*\}', text, re.DOTALL)
            if match:
                return json.loads(match.group())
        except (json.JSONDecodeError, AttributeError):
            pass
    return None


def _fallback_parse(query: str) -> Dict[str, Any]:
    q = query.lower().strip()
    parsed = {
        "entity": None, "country": None, "sector": None,
        "technology": None, "date_from": None, "date_to": None,
        "keywords": q
    }

    for entity_type, keywords in ENTITY_KEYWORDS.items():
        if any(kw in q.split() for kw in keywords):
            parsed["entity"] = entity_type
            break

    for country_raw, country_name in COUNTRY_MAP.items():
        if country_raw in q:
            parsed["country"] = country_name
            break
    if not parsed["country"]:
        for c in FALLBACK_COUNTRIES:
            if c in q:
                parsed["country"] = c.title()
                break

    for sector_raw, sector_name in SECTOR_MAP.items():
        if sector_raw in q:
            parsed["sector"] = sector_name
            break

    for tech_raw, tech_name in TECH_MAP.items():
        if tech_raw in q:
            parsed["technology"] = tech_name
            break

    date_match = re.search(r'(?:after|since|from|>)\s*(\d{4})', q)
    if date_match:
        parsed["date_from"] = date_match.group(1)
    date_match = re.search(r'(?:before|until|<\s*)\s*(\d{4})', q)
    if date_match:
        parsed["date_to"] = date_match.group(1)

    return parsed
