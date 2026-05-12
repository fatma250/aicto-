import sqlite3

conn = sqlite3.connect('sarai.db')
cursor = conn.cursor()

cursor.execute('SELECT country, COUNT(*) FROM projects GROUP BY country ORDER BY country')
print('Projects per country:')
total = 0
for row in cursor.fetchall():
    print(f'  {row[0]}: {row[1]} projects')
    total += row[1]

print(f'\nTotal: {total} projects')

conn.close()
