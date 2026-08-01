from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional
from datetime import datetime

class ChatRepository:
    """
    Handles MongoDB persistence logic for Chat sessions and message lists.
    """
    def __init__(self, db: AsyncIOMotorDatabase) -> None:
        self.collection = db["chat_sessions"]

    async def get_active_session(self, user_id: str) -> Optional[dict]:
        """Fetch the most recently active chat session for a user."""
        if not ObjectId.is_valid(user_id):
            return None
        doc = await self.collection.find_one(
            {"user_id": ObjectId(user_id)},
            sort=[("last_active", -1)]
        )
        return doc

    async def create_session(self, user_id: str, greeting: str, context_snapshot: dict) -> dict:
        """Create a new chat session document pre-populated with a context-aware greeting."""
        session_doc = {
            "user_id": ObjectId(user_id),
            "created_at": datetime.utcnow(),
            "last_active": datetime.utcnow(),
            "messages": [
                {
                    "role": "model",
                    "content": greeting,
                    "timestamp": datetime.utcnow(),
                    "crisis_flagged": False
                }
            ],
            "context_snapshot": context_snapshot
        }
        result = await self.collection.insert_one(session_doc)
        session_doc["_id"] = result.inserted_id
        return session_doc

    async def add_message(
        self, session_id: str, role: str, content: str, crisis_flagged: bool = False
    ) -> None:
        """Append a message (from user or model) to the session's log array."""
        if not ObjectId.is_valid(session_id):
            raise ValueError("Invalid session ID for message insertion.")
            
        await self.collection.update_one(
            {"_id": ObjectId(session_id)},
            {
                "$push": {
                    "messages": {
                        "role": role,
                        "content": content,
                        "timestamp": datetime.utcnow(),
                        "crisis_flagged": crisis_flagged
                    }
                },
                "$set": {"last_active": datetime.utcnow()}
            }
        )

    async def clear_sessions(self, user_id: str) -> None:
        """Delete all chat sessions for a user."""
        if ObjectId.is_valid(user_id):
            await self.collection.delete_many({"user_id": ObjectId(user_id)})
