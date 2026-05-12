from app.database import engine, Base
from sqlalchemy import text, inspect
import logging

# Import models to ensure they are registered
from app.models.user import User
from app.models.organization import Organization

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def migrate():
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    
    if 'users' not in tables:
        logger.info("Table 'users' does not exist. Creating tables...")
        Base.metadata.create_all(bind=engine)
        logger.info("Tables created.")
        return

    with engine.connect() as conn:
        columns = [c['name'] for c in inspector.get_columns('users')]
        
        # List of columns to ensure exist
        needed_columns = [
            ("organization_id", "INTEGER"),
            ("reset_token", "VARCHAR(100)"),
            ("reset_token_expiry", "TIMESTAMP"),
            ("last_login", "TIMESTAMP"),
            ("is_active", "INTEGER")
        ]
        
        for col_name, col_type in needed_columns:
            if col_name not in columns:
                logger.info(f"Adding column '{col_name}' to users table...")
                try:
                    conn.execute(text(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                    logger.info(f"Successfully added {col_name}")
                except Exception as e:
                    logger.error(f"Failed to add {col_name}: {e}")
            else:
                logger.info(f"Column '{col_name}' already exists.")

if __name__ == "__main__":
    migrate()
