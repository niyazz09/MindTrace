from typing import Any
from fastapi import APIRouter, Depends, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel
from app.api.deps import get_db
from app.schemas.user import UserCreate, UserLogin, UserResponse
from app.services.auth import AuthService
from app.repositories.user import UserRepository
from app.core import security

router = APIRouter()

class TokenResponse(BaseModel):
    """Token reply payload incorporating the authenticated user profile details."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_in: UserCreate, 
    db: AsyncIOMotorDatabase = Depends(get_db)
) -> Any:
    """
    Register a new user account.
    Validates payload format, hashes credentials, and persists domain entity record.
    """
    user_repo = UserRepository(db)
    auth_service = AuthService(user_repo)
    user_entity = await auth_service.register_user(user_in)
    return user_entity

@router.post("/login", response_model=TokenResponse)
async def login(
    credentials: UserLogin, 
    db: AsyncIOMotorDatabase = Depends(get_db)
) -> Any:
    """
    Authenticate user credentials and issue access and refresh tokens.
    """
    user_repo = UserRepository(db)
    auth_service = AuthService(user_repo)
    user_entity = await auth_service.authenticate_user(credentials)
    
    access_token = security.create_access_token(user_entity.id)
    refresh_token = security.create_refresh_token(user_entity.id)
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": user_entity
    }

import random
import datetime
from fastapi import HTTPException

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    email: str
    code: str
    new_password: str

@router.post("/forgot-password")
async def forgot_password_endpoint(
    payload: ForgotPasswordRequest,
    db: AsyncIOMotorDatabase = Depends(get_db)
) -> Any:
    """
    Request a password reset. Generates a 6-digit code, prints to console, and sets expiry.
    """
    user_repo = UserRepository(db)
    user = await user_repo.get_by_email(payload.email)
    
    # Always return same message to prevent user enumeration
    msg = "If your email is registered, a password reset code has been sent."
    
    if user:
        code = "".join(random.choices("0123456789", k=6))
        expiry = datetime.datetime.now(datetime.UTC) + datetime.timedelta(minutes=15)
        await user_repo.set_reset_code(payload.email, code, expiry)
        print(f"\n[SECURITY] PASSWORD RESET CODE FOR {payload.email} IS: {code}\n")
        
    return {"message": msg}

@router.post("/reset-password")
async def reset_password_endpoint(
    payload: ResetPasswordRequest,
    db: AsyncIOMotorDatabase = Depends(get_db)
) -> Any:
    """
    Reset password using email verification code.
    """
    user_repo = UserRepository(db)
    user = await user_repo.get_by_email(payload.email)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid email or expired code.")
        
    reset_data = await user_repo.get_reset_data(payload.email)
    if not reset_data or not reset_data["reset_code"] or reset_data["reset_code"] != payload.code:
        raise HTTPException(status_code=400, detail="Invalid verification code.")
        
    expiry = reset_data["reset_expiry"]
    now = datetime.datetime.now(datetime.UTC)
    if expiry.tzinfo is None:
        expiry = expiry.replace(tzinfo=datetime.UTC)
        
    if now > expiry:
        raise HTTPException(status_code=400, detail="Verification code has expired.")
        
    hashed_pw = security.hash_password(payload.new_password)
    await user_repo.update_password(payload.email, hashed_pw)
    
    return {"message": "Password has been successfully reset."}
