import os
import sys
from datetime import datetime, timezone

# Add backend directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import engine, Base, SessionLocal
from app.models.stakeholder import Stakeholder
from app.models.project import Project
from app.models.project_stakeholder import ProjectStakeholder
from app.models.user import User

def sync_and_seed():
    # 1. Recreate tables to match new schema
    print("🔄 Syncing database schema...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # 2. Create an admin user for ownership
        print("👤 Creating admin user...")
        admin = User(
            email="admin@sarai.org",
            password_hash="hashed_password", # Simplified for seeding
            role="admin"
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)

        # 3. Create Stakeholders
        print("🏢 Seeding Stakeholders...")
        stakeholders_data = [
            {"name": "Birzeit University", "type": "university", "country": "Palestine", "city": "Ramallah", "website": "https://www.birzeit.edu"},
            {"name": "SDAIA", "type": "government", "country": "Saudi Arabia", "city": "Riyadh", "website": "https://sdaia.gov.sa"},
            {"name": "Cairo University AI Lab", "type": "lab", "country": "Egypt", "city": "Cairo", "website": "https://cu.edu.eg"},
            {"name": "InstaDeep", "type": "startup", "country": "Tunisia", "city": "Tunis", "website": "https://www.instadeep.com"},
            {"name": "AICTO", "type": "government", "country": "Tunisia", "city": "Tunis", "website": "https://aicto.org"}
        ]
        
        stakeholders = []
        for data in stakeholders_data:
            s = Stakeholder(**data)
            db.add(s)
            stakeholders.append(s)
        db.commit()

        # 4. Create Projects
        print("🚀 Seeding Projects...")
        projects_data = [
            {
                "title": "Arab Common AI Strategy 2023",
                "description": "A regional initiative to harmonize AI policies across Arab states.",
                "sector": "Government",
                "ai_technology": "Policy AI",
                "status": "production",
                "country": "Regional",
                "user_id": admin.id
            },
            {
                "title": "Nile Water Monitoring System",
                "description": "Using satellite imagery and AI to predict Nile water levels.",
                "sector": "Environment",
                "ai_technology": "Computer Vision",
                "status": "prototype",
                "country": "Egypt",
                "user_id": admin.id
            },
            {
                "title": "Olive Crop Disease Detection",
                "description": "AI-powered mobile app for Palestinian farmers.",
                "sector": "Agriculture",
                "ai_technology": "Deep Learning",
                "status": "idea",
                "country": "Palestine",
                "user_id": admin.id
            }
        ]
        
        projects = []
        for data in projects_data:
            p = Project(**data)
            db.add(p)
            projects.append(p)
        db.commit()

        # 5. Link them (Many-to-Many)
        print("🔗 Establishing collaborations...")
        
        # Project 1: AICTO (Developer) + SDAIA (Funding)
        links = [
            ProjectStakeholder(project_id=projects[0].id, stakeholder_id=stakeholders[4].id, role="lead"),
            ProjectStakeholder(project_id=projects[0].id, stakeholder_id=stakeholders[1].id, role="funding"),
            
            # Project 2: Cairo University (Research) + AICTO (Partner)
            ProjectStakeholder(project_id=projects[1].id, stakeholder_id=stakeholders[2].id, role="research"),
            ProjectStakeholder(project_id=projects[1].id, stakeholder_id=stakeholders[4].id, role="partner"),
            
            # Project 3: Birzeit University (Developer) + InstaDeep (Technology Partner)
            ProjectStakeholder(project_id=projects[2].id, stakeholder_id=stakeholders[0].id, role="developer"),
            ProjectStakeholder(project_id=projects[2].id, stakeholder_id=stakeholders[3].id, role="partner")
        ]
        
        db.add_all(links)
        db.commit()
        
        print("\n✅ Seeding complete!")
        print(f"Created: {len(stakeholders)} stakeholders, {len(projects)} projects, and {len(links)} links.")

    except Exception as e:
        db.rollback()
        print(f"❌ Error during seeding: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    sync_and_seed()
