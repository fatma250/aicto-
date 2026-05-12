from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.user import (
    UserCreate, UserUpdate, UserResponse, UserLogin, LoginResponse,
    ForgotPasswordRequest, ResetPasswordRequest
)
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import os
from uuid import uuid4
from app.services.email_service import send_reset_email

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "super-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

router = APIRouter()


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    import logging
    logger = logging.getLogger(__name__)
    logger.info(f"REGISTER: Attempting to register user with email: {user.email}")
    
    try:
        existing_user = db.query(User).filter(User.email == user.email).first()
        if existing_user:
            logger.warning(f"REGISTER: Email already registered: {user.email}")
            raise HTTPException(status_code=400, detail="Email already registered")

        db_user = User(
            organization_name=user.organization_name,
            organization_type=user.organization_type,
            email=user.email,
            password_hash=hash_password(user.password),
            phone=user.phone,
            website=user.website,
            country=user.country,
            city=user.city,
            address=user.address,
            sector=user.sector,
            description=user.description,
            logo=user.logo,
            role=user.role,
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        logger.info(f"REGISTER: Successfully registered user: {user.email} (ID: {db_user.id})")
        return db_user
    except Exception as e:
        logger.error(f"REGISTER: Error during registration: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


@router.post("/login", response_model=LoginResponse)
def login_user(credentials: UserLogin, db: Session = Depends(get_db)):
    import logging
    logger = logging.getLogger(__name__)
    logger.info(f"LOGIN: Attempting login for email: {credentials.email}")
    
    try:
        user = db.query(User).filter(User.email == credentials.email).first()
        if not user:
            logger.warning(f"LOGIN: User not found: {credentials.email}")
            raise HTTPException(status_code=401, detail="Invalid email or password")
            
        if not verify_password(credentials.password, user.password_hash):
            logger.warning(f"LOGIN: Invalid password for user: {credentials.email}")
            raise HTTPException(status_code=401, detail="Invalid email or password")

        user.last_login = datetime.now(timezone.utc)
        db.commit()
        db.refresh(user)

        access_token = create_access_token(data={"sub": str(user.id), "email": user.email})
        logger.info(f"LOGIN: Successful login for user: {credentials.email}")
        return LoginResponse(access_token=access_token, token_type="bearer", user=user)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"LOGIN: Unexpected error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


# @router.post("/forgot-password")
# def forgot_password(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
#     user = db.query(User).filter(User.email == request.email).first()

#     if user:
#         token = uuid4().hex
#         expiry = datetime.now(timezone.utc) + timedelta(minutes=15)
#         user.reset_token = token
#         user.reset_token_expiry = expiry
#         db.commit()
#         send_reset_email(user.email, user.organization_name, token)

#     return {"message": "If the email exists, a password reset link has been sent."}


@router.post("/reset-password/{token}")
def reset_password(token: str, request: ResetPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.reset_token == token).first()

    if not user or not user.reset_token_expiry or user.reset_token_expiry < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")

    user.password_hash = hash_password(request.password)
    user.reset_token = None
    user.reset_token_expiry = None
    db.commit()

    return {"message": "Password has been reset successfully."}


@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.put("/{user_id}", response_model=UserResponse)
def update_user(user_id: int, user_update: UserUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    update_data = user_update.model_dump(exclude_unset=True)
    if "password" in update_data and update_data["password"]:
        update_data["password_hash"] = hash_password(update_data.pop("password"))

    for key, value in update_data.items():
        setattr(user, key, value)

    user.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()


@router.post("/forgot-password")
def forgot_password(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    import logging
    logger = logging.getLogger(__name__)
    
    logger.info(f"[FORGOT] === START === Email: {request.email}")
    
    try:
        # 1. Find user
        logger.info("[FORGOT] Searching for user...")
        user = db.query(User).filter(User.email == request.email).first()
        
        if user:
            logger.info(f"[FORGOT] User found: {user.organization_name} (ID: {user.id})")
            
            # 2. Generate secure token
            logger.info("[FORGOT] Generating reset token...")
            token = uuid4().hex
            expiry = datetime.now(timezone.utc) + timedelta(minutes=15)
            
            # 3. Save to database
            logger.info("[FORGOT] Saving token to database...")
            user.reset_token = token
            user.reset_token_expiry = expiry
            db.commit()
            logger.info(f"[FORGOT] Token saved: {token[:8]}... (expires: {expiry})")
            
            # 4. Send email
            logger.info("[FORGOT] Sending reset email...")
            email_sent = send_reset_email(user.email, user.organization_name, token)
            
            if email_sent:
                logger.info("[FORGOT] Email sent successfully")
            else:
                logger.warning("[FORGOT] Email not sent - check SMTP configuration")
        else:
            logger.info("[FORGOT] No user found with that email")
        
        # Always return success for security
        logger.info("[FORGOT] === END (200 OK) ===")
        return {"message": "If the email exists, a password reset link has been sent."}
    
    except Exception as e:
        logger.error(f"[FORGOT] ❌ CRITICAL ERROR: {type(e).__name__}: {e}")
        import traceback
        logger.error(f"[FORGOT] Traceback: {traceback.format_exc()}")
        logger.info("[FORGOT] === END (ERROR) ===")
        raise HTTPException(status_code=500, detail="Internal server error. Check logs.")