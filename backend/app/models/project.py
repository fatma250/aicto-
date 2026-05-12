from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, CheckConstraint, Index
from sqlalchemy.orm import relationship
from app.database import Base
from app.database.vector import VectorColumn
from datetime import datetime, timezone


class Project(Base):
    """
    AI Projects/Initiatives in the Arab region.
    Core entity of the SARAI platform.
    """
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, autoincrement=True)
    
    # Basic information
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    
    # Categorization
    sector = Column(String(100), nullable=True)
    ai_technology = Column(String(100), nullable=True)
    sdg_alignment = Column(String(255), nullable=True)
    
    # Status: pending, approved, rejected
    status = Column(
        String(50),
        default="pending",
        nullable=False,
        comment="pending / approved / rejected"
    )
    
    # Geographic information
    country_id = Column(Integer, ForeignKey("countries.id", ondelete="SET NULL"), nullable=True)
    
    # Ownership (User who created the entry)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Moderation metadata
    submitted_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    reviewed_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    rejection_reason = Column(Text, nullable=True)
    
    # Metadata
    website = Column(String(500), nullable=True)
    start_date = Column(DateTime(timezone=True), nullable=True)
    end_date = Column(DateTime(timezone=True), nullable=True)
    
    # Metrics & Visibility
    is_featured = Column(Integer, default=0, nullable=False)
    is_published = Column(Integer, default=1, nullable=False)
    views_count = Column(Integer, default=0, nullable=False)
    
    # AI embedding for semantic search (pgvector)
    embedding = Column(VectorColumn(), nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    owner = relationship("User", foreign_keys=[user_id], back_populates="projects")
    reviewer = relationship("User", foreign_keys=[reviewed_by])
    country = relationship("Country")
    documents = relationship("ProjectDocument", backref="project", cascade="all, delete-orphan")
    
    # Many-to-Many Relationship with Stakeholders via Join Table
    stakeholder_associations = relationship(
        "ProjectStakeholder", 
        back_populates="project", 
        cascade="all, delete-orphan"
    )

    @property
    def stakeholders(self):
        return self.stakeholder_associations

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "sector": self.sector,
            "ai_technology": self.ai_technology,
            "sdg_alignment": self.sdg_alignment,
            "status": self.status,
            "country_id": self.country_id,
            "user_id": self.user_id,
            "submitted_at": self.submitted_at,
            "reviewed_at": self.reviewed_at,
            "reviewed_by": self.reviewed_by,
            "rejection_reason": self.rejection_reason,
            "website": self.website,
            "start_date": self.start_date,
            "end_date": self.end_date,
            "is_featured": self.is_featured,
            "is_published": self.is_published,
            "views_count": self.views_count,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "documents": [d.to_dict() for d in self.documents]
        }

    __table_args__ = (
        CheckConstraint(
            "status IN ('pending', 'approved', 'rejected', 'idea', 'prototype', 'production', 'ongoing', 'completed')",
            name="chk_project_status_v2"
        ),
        Index("idx_projects_title", "title"),
        Index("idx_projects_status", "status"),
        Index("idx_projects_country_id", "country_id"),
    )
