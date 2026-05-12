from app.database import SessionLocal
from app.models.user import User
import hashlib

def add_user():
    db = SessionLocal()
    email = "mariemsaidi@esprit.tn"
    password = "password123" # Default password
    hashed_password = hashlib.sha256(password.encode()).hexdigest()
    
    user = db.query(User).filter(User.email == email).first()
    if not user:
        print(f"Creating user {email}...")
        user = User(
            email=email,
            password_hash=hashed_password,
            organization_name="ESPRIT",
            organization_type="University",
            role="organization",
            is_active=1
        )
        db.add(user)
        db.commit()
        print(f"User {email} created successfully with password: {password}")
    else:
        print(f"User {email} already exists.")
    db.close()

if __name__ == "__main__":
    add_user()
