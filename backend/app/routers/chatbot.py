from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.chatbot_service import (
    detect_intent,
    query_projects,
    query_stakeholders,
    query_analytics,
    format_results_for_prompt,
    call_ollama,
)

router = APIRouter()


class ChatbotRequest(BaseModel):
    question: str


class ChatbotResponse(BaseModel):
    answer: str
    data: list | dict | None = None


@router.post("/ask", response_model=ChatbotResponse)
async def ask_chatbot(req: ChatbotRequest, db: Session = Depends(get_db)):
    question = req.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    intent = detect_intent(question)
    intent_type = intent.get('intent')

    data = None

    if intent_type == 'search_projects':
        data = query_projects(
            db,
            sector=intent.get('sector'),
            technology=intent.get('technology'),
            country=intent.get('country'),
        )
    elif intent_type == 'search_stakeholders':
        data = query_stakeholders(
            db,
            stakeholder_type=intent.get('type'),
            country=intent.get('country'),
        )
    elif intent_type == 'analytics_query':
        data = query_analytics(db, intent.get('subtype', 'overview'))

    context = format_results_for_prompt(intent_type, data)
    answer = await call_ollama(question, context)

    raw = None
    if data is not None:
        if isinstance(data, list):
            raw = [
                d.to_dict() if hasattr(d, 'to_dict') else d
                for d in data
            ] if data else []
        else:
            raw = data

    return ChatbotResponse(answer=answer, data=raw)
