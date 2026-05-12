"""
Verify current database state before cleanup
"""
from app.database import engine
from sqlalchemy import text

print("=" * 80)
print("SARAI DATABASE STATE VERIFICATION")
print("=" * 80)

with engine.connect() as conn:
    # Check users
    print("\n[USERS]")
    result = conn.execute(text("SELECT COUNT(*) FROM users"))
    user_count = result.scalar()
    print(f"  Total users: {user_count}")
    
    if user_count > 0:
        result = conn.execute(text("SELECT id, username, email, role FROM users LIMIT 5"))
        for row in result:
            print(f"    • ID {row[0]}: {row[1]} ({row[2]}) - Role: {row[3]}")
    
    # Check countries
    print("\n[COUNTRIES]")
    result = conn.execute(text("SELECT COUNT(*) FROM countries"))
    country_count = result.scalar()
    print(f"  Total countries: {country_count}")
    
    # Check organizations
    print("\n[ORGANIZATIONS]")
    result = conn.execute(text("SELECT COUNT(*) FROM organizations"))
    org_count = result.scalar()
    print(f"  Total organizations: {org_count}")
    
    if org_count > 0:
        result = conn.execute(text("SELECT id, name, type FROM organizations LIMIT 5"))
        for row in result:
            print(f"    • ID {row[0]}: {row[1]} ({row[2]})")
    
    # Check sectors
    print("\n[SECTORS]")
    result = conn.execute(text("SELECT COUNT(*) FROM sectors"))
    sector_count = result.scalar()
    print(f"  Total sectors: {sector_count}")
    
    # Check AI technologies
    print("\n[AI TECHNOLOGIES]")
    result = conn.execute(text("SELECT COUNT(*) FROM ai_technologies"))
    tech_count = result.scalar()
    print(f"  Total AI technologies: {tech_count}")
    
    # Check SDGs
    print("\n[SDGs]")
    result = conn.execute(text("SELECT COUNT(*) FROM sdgs"))
    sdg_count = result.scalar()
    print(f"  Total SDGs: {sdg_count}")
    
    # Check projects
    print("\n[PROJECTS]")
    result = conn.execute(text("SELECT COUNT(*) FROM projects"))
    project_count = result.scalar()
    print(f"  Total projects: {project_count}")
    
    if project_count > 0:
        print("\n  Current projects:")
        result = conn.execute(text("""
            SELECT id, title, status, 
                   COALESCE(organization_id::text, 'NULL') as org_id,
                   COALESCE(country_id::text, 'NULL') as country_id,
                   COALESCE(sector_id::text, 'NULL') as sector_id
            FROM projects 
            ORDER BY id
        """))
        for row in result:
            print(f"    • ID {row[0]}: {row[1]}")
            print(f"      Status: {row[2]} | Org ID: {row[3]} | Country ID: {row[4]} | Sector ID: {row[5]}")
    
    # Check project relationships
    print("\n[PROJECT RELATIONSHIPS]")
    result = conn.execute(text("SELECT COUNT(*) FROM project_technologies"))
    tech_rel_count = result.scalar()
    print(f"  Project-Technology links: {tech_rel_count}")
    
    result = conn.execute(text("SELECT COUNT(*) FROM project_sdgs"))
    sdg_rel_count = result.scalar()
    print(f"  Project-SDG links: {sdg_rel_count}")
    
    result = conn.execute(text("SELECT COUNT(*) FROM project_tags"))
    tag_rel_count = result.scalar()
    print(f"  Project-Tag links: {tag_rel_count}")

print("\n" + "=" * 80)
print("DATABASE STATE SUMMARY")
print("=" * 80)
print(f"  Users: {user_count}")
print(f"  Countries: {country_count}")
print(f"  Organizations: {org_count}")
print(f"  Sectors: {sector_count}")
print(f"  AI Technologies: {tech_count}")
print(f"  SDGs: {sdg_count}")
print(f"  Projects: {project_count}")
print(f"  Project-Technology links: {tech_rel_count}")
print(f"  Project-SDG links: {sdg_rel_count}")
print("=" * 80)

if project_count > 0:
    print("\n⚠ WARNING: Database contains projects that will be DELETED")
    print("Run 'python run_data_cleanup.py' to clean and populate with real data")
else:
    print("\n✓ Database is clean and ready for real data")
    print("Run 'python clean_real_projects.py' to populate with real Arab AI projects")
