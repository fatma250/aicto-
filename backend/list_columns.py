from app.database import engine
from sqlalchemy import text

def list_cols(table):
    with engine.connect() as conn:
        res = conn.execute(text(f"SELECT column_name FROM information_schema.columns WHERE table_name = '{table}'"))
        cols = [r[0] for r in res]
        print(f"Columns for {table}: {cols}")

if __name__ == "__main__":
    list_cols('projects')
    list_cols('stakeholders')
