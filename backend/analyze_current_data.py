"""
Analyze current database data to identify fake/test/demo projects
"""
from app.database import engine
from sqlalchemy import text
import json

print("=" * 80)
print("SARAI Database Analysis - Identifying Fake/Test Data")
print("=" * 80)

with engine.connect() as conn:
    # Analyze projects
    print("\n" + "=" * 80)
    print("PROJECTS ANALYSIS")
    print("=" * 80)
    
    result = conn.execute(text("""
        SELECT id, title, organization, country_id, sector, technology, 
               description, status, created_at
        FROM projects
        ORDER BY id
    """))
    
    projects = result.fetchall()
    print(f"\nTotal projects: {len(projects)}")
    
    fake_indicators = ['string', 'test', 'demo', 'lorem', 'ipsum', 'sample', 'fake', 'example']
    
    print("\n" + "-" * 80)
    print("PROJECT DETAILS:")
    print("-" * 80)
    
    fake_projects = []
    real_projects = []
    
    for p in projects:
        is_fake = False
        reasons = []
        
        # Check for fake indicators in title
        title_lower = str(p[1]).lower() if p[1] else ""
        for indicator in fake_indicators:
            if indicator in title_lower:
                is_fake = True
                reasons.append(f"Title contains '{indicator}'")
        
        # Check for fake indicators in organization
        org_lower = str(p[2]).lower() if p[2] else ""
        for indicator in fake_indicators:
            if indicator in org_lower:
                is_fake = True
                reasons.append(f"Organization contains '{indicator}'")
        
        # Check for fake indicators in description
        desc_lower = str(p[6]).lower() if p[6] else ""
        for indicator in fake_indicators:
            if indicator in desc_lower:
                is_fake = True
                reasons.append(f"Description contains '{indicator}'")
        
        # Check for very short or empty descriptions
        if not p[6] or len(str(p[6])) < 20:
            is_fake = True
            reasons.append("Description too short or empty")
        
        # Check for generic/placeholder titles
        if p[1] in ['AI Project', 'Test Project', 'Project', 'New Project']:
            is_fake = True
            reasons.append("Generic placeholder title")
        
        status = "🔴 FAKE/TEST" if is_fake else "✅ REAL"
        
        print(f"\n{status} - ID: {p[0]}")
        print(f"  Title: {p[1]}")
        print(f"  Organization: {p[2]}")
        print(f"  Country ID: {p[3]}")
        print(f"  Sector: {p[4]}")
        print(f"  Technology: {p[5]}")
        print(f"  Status: {p[7]}")
        print(f"  Created: {p[8]}")
        if is_fake:
            print(f"  ⚠️  Reasons: {', '.join(reasons)}")
            fake_projects.append(p[0])
        else:
            real_projects.append(p[0])
    
    print("\n" + "=" * 80)
    print("SUMMARY")
    print("=" * 80)
    print(f"Total projects: {len(projects)}")
    print(f"✅ Real projects: {len(real_projects)} - IDs: {real_projects}")
    print(f"🔴 Fake/Test projects: {len(fake_projects)} - IDs: {fake_projects}")
    
    # Analyze organizations
    print("\n" + "=" * 80)
    print("ORGANIZATIONS ANALYSIS")
    print("=" * 80)
    
    result = conn.execute(text("""
        SELECT id, name, type, category, country_id, email, website, description
        FROM organizations
        ORDER BY id
    """))
    
    orgs = result.fetchall()
    print(f"\nTotal organizations: {len(orgs)}")
    
    fake_orgs = []
    real_orgs = []
    
    for o in orgs:
        is_fake = False
        reasons = []
        
        name_lower = str(o[1]).lower() if o[1] else ""
        for indicator in fake_indicators:
            if indicator in name_lower:
                is_fake = True
                reasons.append(f"Name contains '{indicator}'")
        
        if is_fake:
            fake_orgs.append(o[0])
            print(f"\n🔴 FAKE - ID: {o[0]}")
            print(f"  Name: {o[1]}")
            print(f"  Type: {o[2]}")
            print(f"  ⚠️  Reasons: {', '.join(reasons)}")
        else:
            real_orgs.append(o[0])
            print(f"\n✅ REAL - ID: {o[0]}")
            print(f"  Name: {o[1]}")
            print(f"  Type: {o[2]}")
    
    print(f"\n✅ Real organizations: {len(real_orgs)}")
    print(f"🔴 Fake organizations: {len(fake_orgs)}")
    
    # Analyze stakeholders
    print("\n" + "=" * 80)
    print("STAKEHOLDERS ANALYSIS (Legacy)")
    print("=" * 80)
    
    result = conn.execute(text("""
        SELECT id, name, type, category, country
        FROM stakeholders
        ORDER BY id
    """))
    
    stakeholders = result.fetchall()
    print(f"\nTotal stakeholders: {len(stakeholders)}")
    
    for s in stakeholders:
        name_lower = str(s[1]).lower() if s[1] else ""
        is_fake = any(indicator in name_lower for indicator in fake_indicators)
        status = "🔴 FAKE" if is_fake else "✅ REAL"
        print(f"{status} - ID: {s[0]}, Name: {s[1]}, Type: {s[2]}")
    
    # Analyze resources
    print("\n" + "=" * 80)
    print("RESOURCES ANALYSIS")
    print("=" * 80)
    
    result = conn.execute(text("""
        SELECT id, title, type, category, description
        FROM resources
        ORDER BY id
    """))
    
    resources = result.fetchall()
    print(f"\nTotal resources: {len(resources)}")
    
    for r in resources:
        title_lower = str(r[1]).lower() if r[1] else ""
        is_fake = any(indicator in title_lower for indicator in fake_indicators)
        status = "🔴 FAKE" if is_fake else "✅ REAL"
        print(f"{status} - ID: {r[0]}, Title: {r[1]}, Type: {r[2]}")

print("\n" + "=" * 80)
print("Analysis Complete!")
print("=" * 80)
