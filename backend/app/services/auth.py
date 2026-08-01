from fastapi import status
from app.repositories.user import UserRepository
from app.entities.user import User, UserSettings, UserStreak
from app.schemas.user import UserCreate, UserLogin
from app.core import security
from app.exceptions.auth import AuthException
from app.constants.errors import EMAIL_ALREADY_EXISTS, PASSWORDS_DO_NOT_MATCH

class AuthService:
    """
    Business logic coordinator for user registration and authentication processes.
    Communicates strictly via UserRepository, keeping HTTP routing distinct.
    """
    def __init__(self, user_repo: UserRepository) -> None:
        self.user_repo = user_repo

    async def register_user(self, user_in: UserCreate) -> User:
        """
        Check if user email already exists, hashes the password, and creates the entity record.
        Raises AuthException if the email is taken.
        """
        existing = await self.user_repo.get_by_email(user_in.email)
        if existing:
            raise AuthException(
                detail=EMAIL_ALREADY_EXISTS,
                status_code=status.HTTP_400_BAD_REQUEST
            )

        hashed_pw = security.hash_password(user_in.password)
        new_user = User(
            id=None,
            email=str(user_in.email),
            username=user_in.username,
            hashed_password=hashed_pw,
            settings=UserSettings(timezone="UTC", theme="light"),
            streak_cache=UserStreak(current_streak=0, longest_streak=0)
        )
        return await self.user_repo.create(new_user)

    async def authenticate_user(self, credentials: UserLogin) -> User:
        """
        Authenticate a user against stored hashed password records.
        Raises AuthException on credentials mismatch.
        """
        user = await self.user_repo.get_by_email(credentials.email)
        if not user or not security.verify_password(credentials.password, user.hashed_password):
            raise AuthException(
                detail=PASSWORDS_DO_NOT_MATCH,
                status_code=status.HTTP_401_UNAUTHORIZED
            )
        return user
