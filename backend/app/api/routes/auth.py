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
