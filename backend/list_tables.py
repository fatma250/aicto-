import sqlite3

conn = sqlite3.connect('sarai.db')
cursor = conn.cursor()

cursor.execute('SELECT name FROM sqlite_master WHERE type="table"')
print('Tables in sarai.db:')
for row in cursor.fetchall():
    print(f'  {row[0]}')
    
    # Count rows in each table
    try:
        cursor.execute(f'SELECT COUNT(*) FROM {row[0]}')
        count = cursor.fetchone()[0]
        print(f'    -> {count} rows')
    except:
        pass

conn.close()
