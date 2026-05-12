"""
Final fix: Delete all projects from sarai.db and copy from app.db
"""
import sqlite3
import shutil

print("🔧 Final Fix - Copying projects from app.db to sarai.db")
print("=" * 60)

# Backup sarai.db
try:
    shutil.copy('sarai.db', 'sarai.db.backup')
    print("✅ Backup created: sarai.db.backup")
except:
    pass

# Connect to both databases
app_conn = sqlite3.connect('app.db')
sarai_conn = sqlite3.connect('sarai.db')

app_cursor = app_conn.cursor()
sarai_cursor = sarai_conn.cursor()

try:
    # Delete ALL projects from sarai.db
    print("\n🗑️  Deleting all projects from sarai.db...")
    sarai_cursor.execute("DELETE FROM projects")
    sarai_conn.commit()
    print("✅ All projects deleted")
    
    # Copy all projects from app.db
    print("\n📊 Copying projects from app.db...")
    app_cursor.execute("SELECT * FROM projects")
    projects = app_cursor.fetchall()
    
    # Get column count
    app_cursor.execute("PRAGMA table_info(projects)")
    columns = app_cursor.fetchall()
    placeholders = ','.join(['?' for _ in columns])
    
    for project in projects:
        sarai_cursor.execute(f"INSERT INTO projects VALUES ({placeholders})", project)
    
    sarai_conn.commit()
    print(f"✅ Copied {len(projects)} projects")
    
    # Verify
    sarai_cursor.execute("SELECT COUNT(*) FROM projects")
    count = sarai_cursor.fetchone()[0]
    print(f"\n✅ Verification: sarai.db now has {count} projects")
    
    # Show first 3
    sarai_cursor.execute("SELECT id, title, country FROM projects LIMIT 3")
    print("\nFirst 3 projects:")
    for row in sarai_cursor.fetchall():
        print(f"  {row[0]}: {row[1]} ({row[2]})")
    
    print("\n" + "=" * 60)
    print("✅ SUCCESS! Now restart the backend.")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    sarai_conn.rollback()
finally:
    app_conn.close()
    sarai_conn.close()
