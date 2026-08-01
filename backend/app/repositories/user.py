from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional
from app.entities.user import User, UserSettings, UserStreak

class UserRepository:
    """
    Handles MongoDB persistence logic for User entities.
    Translates raw BSON documents to database-agnostic domain entities.
    """
    def __init__(self, db: AsyncIOMotorDatabase) -> None:
        self.collection = db["users"]

    def _to_entity(self, doc: dict) -> User:
        """Translate database document to domain entity."""
        return User(
            id=str(doc["_id"]),
            email=doc["email"],
            username=doc["username"],
            hashed_password=doc["hashed_password"],
            created_at=doc["created_at"],
            settings=UserSettings(
                timezone=doc["settings"].get("timezone", "UTC"),
                theme=doc["settings"].get("theme", "light")
            ),
            streak_cache=UserStreak(
                current_streak=doc["streak_cache"].get("current_streak", 0),
                longest_streak=doc["streak_cache"].get("longest_streak", 0),
                last_computed_date=doc["streak_cache"].get("last_computed_date")
            )
        )

    def _to_document(self, entity: User) -> dict:
        """Translate domain entity to database dictionary."""
        doc = {
            "email": entity.email.strip().lower(),
            "username": entity.username.strip(),
            "hashed_password": entity.hashed_password,
            "created_at": entity.created_at,
            "settings": {
                "timezone": entity.settings.timezone,
                "theme": entity.settings.theme
            },
            "streak_cache": {
                "current_streak": entity.streak_cache.current_streak,
                "longest_streak": entity.streak_cache.longest_streak,
                "last_computed_date": entity.streak_cache.last_computed_date
            }
        }
        if entity.id:
            doc["_id"] = ObjectId(entity.id)
        return doc

    async def get_by_id(self, user_id: str) -> Optional[User]:
        """Fetch user by string ID representation. Returns None if invalid or not found."""
        if not ObjectId.is_valid(user_id):
            return None
        doc = await self.collection.find_one({"_id": ObjectId(user_id)})
        return self._to_entity(doc) if doc else None

    async def get_by_email(self, email: str) -> Optional[User]:
        """Fetch user by email. Case-insensitive."""
        doc = await self.collection.find_one({"email": email.strip().lower()})
        return self._to_entity(doc) if doc else None

    async def create(self, user: User) -> User:
        """Insert new user entity. Updates the entity ID with the generated ObjectId string."""
        doc = self._to_document(user)
        result = await self.collection.insert_one(doc)
        user.id = str(result.inserted_id)
        return user

    async def update(self, user: User) -> User:
        """Replace database document with updated user entity fields."""
        if not user.id or not ObjectId.is_valid(user.id):
            raise ValueError("Invalid user entity ID for database update.")
        doc = self._to_document(user)
        await self.collection.replace_one({"_id": ObjectId(user.id)}, doc)
        return user

    async def set_reset_code(self, email: str, code: str, expiry) -> None:
        await self.collection.update_one(
            {"email": email.strip().lower()},
            {"$set": {"reset_code": code, "reset_expiry": expiry}}
        )

    async def get_reset_data(self, email: str) -> Optional[dict]:
        doc = await self.collection.find_one({"email": email.strip().lower()})
        if not doc:
            return None
        return {
            "reset_code": doc.get("reset_code"),
            "reset_expiry": doc.get("reset_expiry")
        }

    async def update_password(self, email: str, hashed_pw: str) -> None:
        await self.collection.update_one(
            {"email": email.strip().lower()},
            {"$set": {"hashed_password": hashed_pw}, "$unset": {"reset_code": "", "reset_expiry": ""}}
        )
