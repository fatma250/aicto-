import sqlite3

conn = sqlite3.connect('app.db')
cursor = conn.cursor()

cursor.execute('UPDATE projects SET status = "approved"')
conn.commit()
print(f'✅ Updated {cursor.rowcount} projects to approved status')

cursor.execute('SELECT status, COUNT(*) FROM projects GROUP BY status')
print('\nProject status distribution:')
for row in cursor.fetchall():
    print(f'  {row[0]}: {row[1]}')

conn.close()
