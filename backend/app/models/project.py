from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from app.database import Base
from datetime import datetime

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    organization = Column(String(255), nullable=False)
    country = Column(String(100), nullable=False)
    sector = Column(String(100), nullable=False)  # Health, EduTech, AgriTech, Finance, etc.
    technology = Column(String(100), nullable=False)  # NLP, Computer Vision, etc.
    sdg_alignment = Column(String(100), nullable=True)
    description = Column(Text, nullable=True)
    website = Column(String(500), nullable=True)
    status = Column(String(50), default="active")  # active, completed, in_progress
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)