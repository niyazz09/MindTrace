from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.db.session import db_helper
from app.core.config import settings
from app.constants.auth import JWT_ALGORITHM
from app.exceptions.auth import CredentialsException
from app.repositories.user import UserRepository
from app.entities.user import User
from app.ai.provider import AIProvider
from app.ai.groq_provider import GroqProvider

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login"
)

async def get_db() -> AsyncIOMotorDatabase:
    """
    FastAPI dependency injection provider.
    Yields the active AsyncIOMotorDatabase instance to services.
    """
    return db_helper.database

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncIOMotorDatabase = Depends(get_db)
) -> User:
    """
    FastAPI dependency injection provider.
    Verifies the JWT access token and returns the corresponding User domain entity.
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        token_type: str = payload.get("type")
        if user_id is None or token_type != "access":
            raise CredentialsException()
    except JWTError:
        raise CredentialsException()

    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(user_id)
    if user is None:
        raise CredentialsException()
    return user

async def get_ai_provider() -> AIProvider:
    """
    FastAPI dependency injection provider.
    Returns the configured implementation of the AIProvider interface.
    """
    return GroqProvider()
