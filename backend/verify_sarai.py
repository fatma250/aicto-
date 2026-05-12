import sqlite3

conn = sqlite3.connect('sarai.db')
c = conn.cursor()

c.execute('SELECT COUNT(*) FROM projects WHERE status="approved"')
print(f'Approved projects in sarai.db: {c.fetchone()[0]}')

c.execute('SELECT id, title, country FROM projects WHERE status="approved" ORDER BY id LIMIT 5')
print('\nFirst 5 approved projects:')
for r in c.fetchall():
    print(f'  ID {r[0]}: {r[1]} - {r[2]}')

conn.close()
