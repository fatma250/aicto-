
import os
from sqlalchemy import text
from app.database import engine, using_postgresql

def fix_db():
    if not using_postgresql:
        print("Not using PostgreSQL, skipping fix.")
        return

    print(f"[FIX] Connecting to PostgreSQL...")
    with engine.connect() as conn:
        # 1. Enable pgvector extension
        try:
            print("[FIX] Enabling vector extension...")
            conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
            conn.commit()
            print("[FIX]   Success.")
        except Exception as e:
            print(f"[FIX]   Error enabling vector: {e}")
            conn.rollback()

        # 2. Add embedding column to tables
        tables = ['projects', 'stakeholders', 'resources']
        for table in tables:
            try:
                print(f"[FIX] Checking '{table}' table for embedding column...")
                check_sql = f"""
                    SELECT 1 FROM information_schema.columns 
                    WHERE table_name = '{table}' AND column_name = 'embedding'
                """
                exists = conn.execute(text(check_sql)).fetchone()
                
                if exists:
                    print(f"  Column 'embedding' already exists in '{table}'.")
                else:
                    print(f"  Adding 'embedding' column to '{table}'...")
                    try:
                        # Try as vector first
                        conn.execute(text(f"ALTER TABLE {table} ADD COLUMN embedding vector(768)"))
                        conn.commit()
                        print(f"  Successfully added 'embedding' as vector to '{table}'.")
                    except Exception:
                        conn.rollback()
                        print(f"  Vector type not supported, falling back to TEXT for '{table}'...")
                        conn.execute(text(f"ALTER TABLE {table} ADD COLUMN embedding TEXT"))
                        conn.commit()
                        print(f"  Successfully added 'embedding' as TEXT to '{table}'.")
            except Exception as e:
                print(f"  Error fixing '{table}': {e}")
                conn.rollback()

    print("[FIX] Database fix complete.")

if __name__ == "__main__":
    # Ensure app is in path
    import sys
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    fix_db()
