
from sqlalchemy import text
from app.database import engine

def check_status():
    with engine.connect() as conn:
        try:
            result = conn.execute(text("SELECT status, count(*) FROM projects GROUP BY status"))
            rows = result.fetchall()
            print("Project counts by status:")
            for row in rows:
                print(f"  {row[0]}: {row[1]}")
            
            result = conn.execute(text("SELECT count(*) FROM projects"))
            total = result.scalar()
            print(f"Total projects: {total}")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    check_status()
