from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class StakeholderBase(BaseModel):
    name: str
    type: str  # startup, university, government, NGO, lab, company
    country: Optional[str] = None
    city: Optional[str] = None
    website: Optional[str] = None
    description: Optional[str] = None
    contact_email: Optional[str] = None

class StakeholderCreate(StakeholderBase):
    pass

class StakeholderUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    website: Optional[str] = None
    description: Optional[str] = None
    contact_email: Optional[str] = None

class StakeholderResponse(StakeholderBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Project Stakeholder Relation ---

class ProjectStakeholderBase(BaseModel):
    stakeholder_id: int
    role: str # developer, research, funding, partner

class ProjectStakeholderResponse(ProjectStakeholderBase):
    id: int
    stakeholder: StakeholderResponse
    added_at: datetime

    class Config:
        from_attributes = True
