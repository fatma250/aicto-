from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from app.schemas.stakeholder import ProjectStakeholderResponse
from app.schemas.user import UserResponse
from app.schemas.country import CountryResponse
from app.schemas.document import DocumentResponse

class ProjectBase(BaseModel):
    title: str
    description: Optional[str] = None
    sector: Optional[str] = None
    ai_technology: Optional[str] = None
    sdg_alignment: Optional[str] = None
    status: str = "pending"
    country_id: Optional[int] = None
    website: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

class ProjectCreate(ProjectBase):
    user_id: int

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    sector: Optional[str] = None
    ai_technology: Optional[str] = None
    sdg_alignment: Optional[str] = None
    status: Optional[str] = None
    country_id: Optional[int] = None
    website: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

class ProjectResponse(ProjectBase):
    id: int
    user_id: int
    submitted_at: datetime
    reviewed_at: Optional[datetime] = None
    reviewed_by: Optional[int] = None
    rejection_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    # Include stakeholders in response
    stakeholders: List[ProjectStakeholderResponse] = []
    
    owner: Optional[UserResponse] = None
    country: Optional[CountryResponse] = None
    documents: List[DocumentResponse] = []

    class Config:
        from_attributes = True
