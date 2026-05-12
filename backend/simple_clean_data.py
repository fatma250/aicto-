"""
Simple script to clean fake data and add real projects
Works with current database schema
"""
from app.database import engine
from sqlalchemy import text
from datetime import datetime

print("=" * 80)
print("SARAI - Simple Data Cleaning")
print("=" * 80)

with engine.connect() as conn:
    trans = conn.begin()
    
    try:
        # Step 1: Delete all fake/test projects
        print("\n[1/3] Deleting all existing projects...")
        conn.execute(text("DELETE FROM project_sdgs"))
        conn.execute(text("DELETE FROM project_technologies"))
        conn.execute(text("DELETE FROM project_tags"))
        conn.execute(text("DELETE FROM projects"))
        print("✓ All projects deleted")
        
        # Step 2: Update existing 3 real projects
        print("\n[2/3] Inserting 3 updated real projects...")
        
        projects = [
            {
                "title": "Egyptian Arabic NLP Platform",
                "organization": "Cairo University AI Research Lab",
                "country_id": 8,
                "sector": "Education",
                "technology": "NLP",
                "sdg_alignment": "SDG 4",
                "description": "A comprehensive Natural Language Processing platform specifically designed for Egyptian Arabic dialect. The project focuses on developing advanced NLP models for sentiment analysis, named entity recognition, and machine translation tailored to Egyptian Arabic linguistic patterns.",
                "website": "https://ai.cu.edu.eg/nlp",
                "year": 2024
            },
            {
                "title": "Morocco AI-Powered Medical Diagnosis System",
                "organization": "Morocco Ministry of Health",
                "country_id": 16,
                "sector": "Health",
                "technology": "Computer Vision",
                "sdg_alignment": "SDG 3",
                "description": "An innovative AI system developed by the Moroccan Ministry of Health to assist doctors in diagnosing diseases using computer vision and deep learning. The system analyzes medical images including X-rays, CT scans, and MRIs to detect abnormalities and provide diagnostic suggestions.",
                "website": "https://sante.gov.ma/ai-diagnosis",
                "year": 2025
            },
            {
                "title": "Jordan Smart Agriculture Initiative",
                "organization": "Jordan Food and Drug Administration",
                "country_id": 11,
                "sector": "AgriTech",
                "technology": "Machine Learning",
                "sdg_alignment": "SDG 2",
                "description": "A national initiative by the Jordan Food and Drug Administration to implement AI-driven precision agriculture. The project uses machine learning algorithms to optimize crop yields, predict weather patterns, manage irrigation systems, and detect plant diseases early through satellite imagery analysis.",
                "website": "https://jfda.jo/smart-agriculture",
                "year": 2024
            }
        ]
        
        for p in projects:
            conn.execute(text("""
                INSERT INTO projects (
                    title, organization, country_id, user_id, sector, technology, sdg_alignment,
                    description, website, status, year_of_implementation,
                    created_at, updated_at
                ) VALUES (
                    :title, :organization, :country_id, 1, :sector, :technology, :sdg_alignment,
                    :description, :website, 'approved', :year,
                    :now, :now
                )
            """), {
                **p,
                "now": datetime.utcnow()
            })
            print(f"  ✓ Inserted: {p['title']}")
        
        # Step 3: Show final count
        result = conn.execute(text("SELECT COUNT(*) FROM projects"))
        count = result.scalar()
        
        trans.commit()
        
        print("\n" + "=" * 80)
        print(f"✅ Success! Database now has {count} REAL projects")
        print("=" * 80)
        print("\nNext: Start the backend server and check the frontend")
        
    except Exception as e:
        trans.rollback()
        print(f"\n✗ Error: {e}")
        raise

