"""
Copy projects and stakeholders from app.db to sarai.db
"""
import sqlite3

# Connect to both databases
app_conn = sqlite3.connect('app.db')
sarai_conn = sqlite3.connect('sarai.db')

app_cursor = app_conn.cursor()
sarai_cursor = sarai_conn.cursor()

try:
    # Clear existing data in sarai.db
    print("🗑️  Clearing sarai.db...")
    sarai_cursor.execute("DELETE FROM projects WHERE 1=1")
    sarai_cursor.execute("DELETE FROM stakeholders WHERE 1=1")
    sarai_conn.commit()
    print("✅ Cleared")
    
    # Copy projects
    print("\n📊 Copying projects...")
    app_cursor.execute("SELECT * FROM projects")
    projects = app_cursor.fetchall()
    
    # Get column names
    app_cursor.execute("PRAGMA table_info(projects)")
    columns = [col[1] for col in app_cursor.fetchall()]
    
    placeholders = ','.join(['?' for _ in columns])
    insert_sql = f"INSERT INTO projects ({','.join(columns)}) VALUES ({placeholders})"
    
    for project in projects:
        sarai_cursor.execute(insert_sql, project)
    
    sarai_conn.commit()
    print(f"✅ Copied {len(projects)} projects")
    
    # Copy stakeholders
    print("\n👥 Copying stakeholders...")
    app_cursor.execute("SELECT * FROM stakeholders")
    stakeholders = app_cursor.fetchall()
    
    # Get column names
    app_cursor.execute("PRAGMA table_info(stakeholders)")
    columns = [col[1] for col in app_cursor.fetchall()]
    
    placeholders = ','.join(['?' for _ in columns])
    insert_sql = f"INSERT INTO stakeholders ({','.join(columns)}) VALUES ({placeholders})"
    
    for stakeholder in stakeholders:
        sarai_cursor.execute(insert_sql, stakeholder)
    
    sarai_conn.commit()
    print(f"✅ Copied {len(stakeholders)} stakeholders")
    
    print("\n✅ Data copied successfully from app.db to sarai.db!")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    sarai_conn.rollback()
finally:
    app_conn.close()
    sarai_conn.close()
