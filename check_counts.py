
import sys
import os

# Add the backend directory to sys.path to allow imports from app
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.database import SessionLocal
from app.models.project import Project
from app.models.stakeholder import Stakeholder

def check_counts():
    db = SessionLocal()
    try:
        project_count = db.query(Project).count()
        stakeholder_count = db.query(Stakeholder).count()
        print(f"Projects count: {project_count}")
        print(f"Stakeholders count: {stakeholder_count}")
    finally:
        db.close()

if __name__ == "__main__":
    check_counts()
