"""
Ensure admin user exists for project ownership
"""
from app.database import engine
from sqlalchemy import text
from datetime import datetime
import hashlib

print("=" * 80)
print("SARAI - Ensure Admin User Exists")
print("=" * 80)

with engine.connect() as conn:
    trans = conn.begin()
    
    try:
        # Check if user with ID=1 exists
        result = conn.execute(text("SELECT id, username, email, role FROM users WHERE id = 1"))
        user = result.first()
        
        if user:
            print(f"\n✓ Admin user already exists:")
            print(f"  ID: {user[0]}")
            print(f"  Username: {user[1]}")
            print(f"  Email: {user[2]}")
            print(f"  Role: {user[3]}")
        else:
            print("\n⚠ No user with ID=1 found. Creating admin user...")
            
            # Create admin user
            password = "admin123"  # Default password
            hashed_password = hashlib.sha256(password.encode()).hexdigest()
            
            conn.execute(text("""
                INSERT INTO users (
                    id, username, email, password_hash, full_name, role, 
                    is_active, is_verified, created_at, updated_at
                ) VALUES (
                    1, 'admin', 'admin@sarai.org', :password, 'SARAI Administrator', 'admin',
                    TRUE, TRUE, :now, :now
                )
            """), {
                "password": hashed_password,
                "now": datetime.utcnow()
            })
            
            print("✓ Admin user created successfully")
            print(f"  Username: admin")
            print(f"  Email: admin@sarai.org")
            print(f"  Password: {password}")
            print(f"  Role: admin")
        
        trans.commit()
        print("\n" + "=" * 80)
        print("✅ Admin user ready")
        print("=" * 80)
        
    except Exception as e:
        trans.rollback()
        print(f"\n✗ Error: {e}")
        import traceback
        traceback.print_exc()
        raise
