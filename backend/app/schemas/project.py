from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ProjectBase(BaseModel):
    title: str
    organization: str
    country_id: int
    user_id: int
    sector: str
    technology: str
    sdg_alignment: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    status: str = "active"
    year_of_implementation: Optional[int] = None
    uploaded_documents: Optional[str] = None

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    organization: Optional[str] = None
    country_id: Optional[int] = None
    user_id: Optional[int] = None
    sector: Optional[str] = None
    technology: Optional[str] = None
    sdg_alignment: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    status: Optional[str] = None
    year_of_implementation: Optional[int] = None
    uploaded_documents: Optional[str] = None

class ProjectResponse(ProjectBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
