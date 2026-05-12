"""
Show all projects in the database
"""
from app.database import engine
from sqlalchemy import text

print("=" * 80)
print("PROJECTS IN DATABASE")
print("=" * 80)

with engine.connect() as conn:
    result = conn.execute(text("""
        SELECT p.id, p.title, p.organization, c.name as country, p.sector, p.technology, p.status
        FROM projects p
        LEFT JOIN countries c ON p.country_id = c.id
        ORDER BY p.id
    """))
    
    projects = result.fetchall()
    
    print(f"\nTotal: {len(projects)} projects\n")
    
    for i, p in enumerate(projects, 1):
        print(f"{i}. {p[1]}")
        print(f"   Organization: {p[2]}")
        print(f"   Country: {p[3]}")
        print(f"   Sector: {p[4]}")
        print(f"   Technology: {p[5]}")
        print(f"   Status: {p[6]}")
        print()

print("=" * 80)
