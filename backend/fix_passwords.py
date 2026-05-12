from app.database import SessionLocal
from app.models.user import User
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

def fix_admin():
    db = SessionLocal()
    emails = ["admin@sarai.org", "mariemsaidi@esprit.tn"]
    passwords = {"admin@sarai.org": "admin123", "mariemsaidi@esprit.tn": "password123"}
    
    for email in emails:
        user = db.query(User).filter(User.email == email).first()
        if user:
            print(f"Updating password for {email}...")
            user.password_hash = pwd_context.hash(passwords[email])
            db.commit()
            print(f"Successfully updated {email}")
        else:
            print(f"User {email} not found")
    db.close()

if __name__ == "__main__":
    fix_admin()
