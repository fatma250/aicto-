from app.database import SessionLocal
from app.models.user import User
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

def verify_and_fix():
    db = SessionLocal()
    email = "admin@sarai.org"
    password = "admin123"
    
    user = db.query(User).filter(User.email == email).first()
    if user:
        print(f"User {email} found. Role: {user.role}")
        
        # Hash new password
        new_hash = pwd_context.hash(password)
        user.password_hash = new_hash
        db.commit()
        print(f"Password reset to '{password}' and hashed.")
        
        # Immediate verification
        is_correct = pwd_context.verify(password, user.password_hash)
        print(f"Verification check: {'SUCCESS' if is_correct else 'FAILED'}")
        
        if not is_correct:
            print("CRITICAL: Passlib verify failed immediately after hashing!")
    else:
        print(f"User {email} NOT FOUND in database.")
        
    db.close()

if __name__ == "__main__":
    verify_and_fix()
