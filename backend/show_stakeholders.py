"""
Show all stakeholders/organizations in the database
"""
from app.database import engine
from sqlalchemy import text

print("=" * 80)
print("STAKEHOLDERS / ORGANIZATIONS IN DATABASE")
print("=" * 80)

with engine.connect() as conn:
    # Get total count
    result = conn.execute(text("SELECT COUNT(*) FROM organizations"))
    total = result.scalar()
    
    print(f"\nTotal: {total} organizations\n")
    
    # Get all organizations
    result = conn.execute(text("""
        SELECT o.id, o.name, o.type, c.name as country, o.city, o.website, o.email
        FROM organizations o
        LEFT JOIN countries c ON o.country_id = c.id
        ORDER BY o.type, o.name
    """))
    
    organizations = result.fetchall()
    
    # Group by type
    by_type = {}
    for org in organizations:
        org_type = org[2]
        if org_type not in by_type:
            by_type[org_type] = []
        by_type[org_type].append(org)
    
    # Display by type
    for org_type, orgs in sorted(by_type.items()):
        print(f"\n{'=' * 80}")
        print(f"{org_type.upper()} ({len(orgs)})")
        print('=' * 80)
        
        for i, org in enumerate(orgs, 1):
            print(f"\n{i}. {org[1]}")
            print(f"   Country: {org[3] or 'N/A'}")
            print(f"   City: {org[4] or 'N/A'}")
            if org[5]:
                print(f"   Website: {org[5]}")
            if org[6]:
                print(f"   Email: {org[6]}")
    
    # Statistics
    print("\n" + "=" * 80)
    print("STATISTICS")
    print("=" * 80)
    
    # By type
    print("\nBy Type:")
    result = conn.execute(text("""
        SELECT type, COUNT(*) 
        FROM organizations 
        GROUP BY type 
        ORDER BY COUNT(*) DESC
    """))
    for row in result:
        print(f"  • {row[0]}: {row[1]}")
    
    # By country
    print("\nBy Country (Top 10):")
    result = conn.execute(text("""
        SELECT c.name, COUNT(o.id) 
        FROM organizations o
        LEFT JOIN countries c ON o.country_id = c.id
        GROUP BY c.name 
        ORDER BY COUNT(o.id) DESC
        LIMIT 10
    """))
    for row in result:
        print(f"  • {row[0] or 'Unknown'}: {row[1]}")

print("\n" + "=" * 80)
