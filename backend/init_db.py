from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.database import Base
from app.models.project import Project
from app.models.resource import Resource
from app.models.stakeholder import Stakeholder
from urllib.parse import quote_plus

password = "0000"
db_name = "SARAI_DB"

DATABASE_URL = f"postgresql+psycopg://postgres:{quote_plus(password)}@localhost:5432/{db_name}"

def init_database():
    try:
        engine = create_engine(DATABASE_URL)
        print("Connecting to database...")
        conn = engine.connect()
        print("Connected!")
        
        print("Creating tables...")
        Base.metadata.create_all(bind=engine)
        print("Tables created successfully!")
        
        Session = sessionmaker(bind=engine)
        session = Session()
        
        if session.query(Project).count() == 0:
            projects = [
                Project(title="Egyptian NLP Initiative", organization="AIN", country="Egypt", sector="EduTech", technology="NLP", sdg_alignment="SDG4", description="AI-powered Arabic language learning", website="https://ain.eg", status="active"),
                Project(title="Morocco Smart Health", organization="MoH", country="Morocco", sector="Health", technology="Computer Vision", sdg_alignment="SDG3", description="Medical imaging AI system", website="https://moh.ma", status="active"),
                Project(title="Jordan AgriTech AI", organization="JFDA", country="Jordan", sector="AgriTech", technology="Machine Learning", sdg_alignment="SDG2", description="Crop prediction system", website="https://jfda.jo", status="active"),
            ]
            
            resources = [
                Resource(title="AI Ethics Guidelines", type="Policy Document", category="Ethics", language="Arabic", description="National AI ethics framework", file_url="https://example.com/ethics.pdf"),
                Resource(title="Arabic NLP Dataset", type="Dataset", category="Data", language="Arabic", description="Large Arabic text corpus", file_url="https://example.com/nlp.zip"),
                Resource(title="AI Governance Report", type="Report", category="Governance", language="English", description="Annual AI governance report", file_url="https://example.com/report.pdf"),
            ]
            
            stakeholders = [
                Stakeholder(name="Cairo University AI Lab", type="Research Lab", category="Academic", country="Egypt", website="https://ai.cu.edu.eg", description="Leading AI research in Egypt", contact_email="ai@cu.edu.eg"),
                Stakeholder(name="InnoTech Morocco", type="Startup", category="Private", country="Morocco", website="https://innotech.ma", description="AI startup focusing on NLP", contact_email="hello@innotech.ma"),
                Stakeholder(name="Jordan Ministry of Digital Economy", type="Government", category="Government", country="Jordan", website="https://mde.gov.jo", description="Government body for digital transformation", contact_email="info@mde.gov.jo"),
            ]
            
            session.add_all(projects + resources + stakeholders)
            session.commit()
            print("Sample data inserted!")
        
        session.close()
        conn.close()
        print("Done!")
        
    except Exception as e:
        print(f"Error: {e}")
        print("\nMake sure your PostgreSQL credentials are correct.")
        print("You can check pgAdmin4 connection settings.")

if __name__ == "__main__":
    init_database()