import sqlite3

conn = sqlite3.connect("backend/sarai.db")
cursor = conn.cursor()

print("=== All Tables ===")
cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
for row in cursor.fetchall():
    print(row[0])

print("\n=== Projects Table Schema ===")
cursor.execute("SELECT sql FROM sqlite_master WHERE type='table' AND name='projects'")
row = cursor.fetchone()
if row:
    print(row[0])
else:
    print("Table 'projects' not found")

cursor.execute("PRAGMA table_info(projects)")
print("\n=== Projects Columns ===")
for col in cursor.fetchall():
    print(col)

print("\n=== Current Projects ===")
try:
    cursor.execute("SELECT id, title, organization, country, sector, technology, sdg_alignment, status FROM projects")
    rows = cursor.fetchall()
    for row in rows:
        print(row)
    print(f"Total: {len(rows)}")
except Exception as e:
    print(f"Error: {e}")

print("\n=== Countries ===")
try:
    cursor.execute("SELECT id, name FROM countries ORDER BY id")
    for row in cursor.fetchall():
        print(row)
except Exception as e:
    print(f"Error: {e}")

conn.close()
