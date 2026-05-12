from app.database import engine
from sqlalchemy import inspect, text

def check_db():
    print(f"Connecting to: {engine.url}")
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print(f"Tables found: {len(tables)}")
    for table in tables:
        with engine.connect() as conn:
            try:
                result = conn.execute(text(f"SELECT COUNT(*) FROM {table}"))
                count = result.scalar()
                print(f"  - {table}: {count} rows")
            except Exception as e:
                print(f"  - {table}: Error getting count ({e})")

if __name__ == "__main__":
    check_db()
