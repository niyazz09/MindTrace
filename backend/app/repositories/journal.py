from bson import ObjectId
from pymongo.errors import DuplicateKeyError
from datetime import date, datetime
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List, Optional
from app.entities.journal import JournalEntry
from app.shared.enums import MoodScale, TagEnum

class JournalRepository:
    """
    Handles MongoDB persistence logic for Journal Entry entities.
    Translates BSON to domain entities and enforces soft-deletion filters.
    """
    def __init__(self, db: AsyncIOMotorDatabase) -> None:
        self.collection = db["journals"]

    def _to_entity(self, doc: dict) -> JournalEntry:
        """Translate database document to domain entity."""
        doc_date = doc["date"]
        if isinstance(doc_date, datetime):
            entry_date = doc_date.date()
        elif isinstance(doc_date, str):
            entry_date = date.fromisoformat(doc_date)
        else:
            entry_date = doc_date

        try:
            mood_val = MoodScale(doc["mood"])
        except (ValueError, KeyError, TypeError):
            mood_val = MoodScale.OKAY

        parsed_tags = []
        for t in doc.get("tags", []):
            try:
                parsed_tags.append(TagEnum(t))
            except ValueError:
                parsed_tags.append(TagEnum.OTHER)

        return JournalEntry(
            id=str(doc["_id"]),
            user_id=str(doc["user_id"]),
            date=entry_date,
            mood=mood_val,
            tags=parsed_tags,
            note=doc.get("note", ""),
            ai_reflection=doc.get("ai_reflection"),
            ai_analysis=doc.get("ai_analysis"),  # Load structured analysis dict
            deleted=doc.get("deleted", False),
            deleted_at=doc.get("deleted_at"),
            created_at=doc.get("created_at", datetime.utcnow()),
            updated_at=doc.get("updated_at", datetime.utcnow())
        )

    def _to_document(self, entity: JournalEntry) -> dict:
        """Translate domain entity to database dictionary."""
        date_dt = datetime.combine(entity.date, datetime.min.time())
        doc = {
            "user_id": ObjectId(entity.user_id),
            "date": date_dt,
            "mood": int(entity.mood),
            "tags": [t.value if hasattr(t, "value") else str(t) for t in entity.tags],
            "note": entity.note,
            "ai_reflection": entity.ai_reflection,
            "ai_analysis": entity.ai_analysis,  # Store structured analysis dict
            "deleted": entity.deleted,
            "deleted_at": entity.deleted_at,
            "created_at": entity.created_at,
            "updated_at": entity.updated_at
        }
        if entity.id:
            doc["_id"] = ObjectId(entity.id)
        return doc


    async def get_by_id(self, entry_id: str) -> Optional[JournalEntry]:
        """Fetch a non-deleted journal entry by ID."""
        if not ObjectId.is_valid(entry_id):
            return None
        doc = await self.collection.find_one({
            "_id": ObjectId(entry_id),
            "deleted": {"$ne": True}
        })
        return self._to_entity(doc) if doc else None

    async def get_by_user_and_date(self, user_id: str, entry_date: date) -> Optional[JournalEntry]:
        """Fetch non-deleted entry for a specific user date."""
        if not ObjectId.is_valid(user_id):
            return None
        date_dt = datetime.combine(entry_date, datetime.min.time())
        doc = await self.collection.find_one({
            "user_id": ObjectId(user_id),
            "date": date_dt,
            "deleted": {"$ne": True}
        })
        return self._to_entity(doc) if doc else None

    async def get_all_by_user(self, user_id: str, skip: int = 0, limit: int = 20) -> List[JournalEntry]:
        """Fetch non-deleted journal entries sorted by date descending (paged)."""
        if not ObjectId.is_valid(user_id):
            return []
        cursor = self.collection.find({
            "user_id": ObjectId(user_id),
            "deleted": {"$ne": True}
        }).sort("date", -1).skip(skip).limit(limit)
        docs = await cursor.to_list(None)
        return [self._to_entity(d) for d in docs]

    async def get_all_entries(self, user_id: str) -> List[JournalEntry]:
        """Fetch all non-deleted journal entries for a user without pagination limits."""
        if not ObjectId.is_valid(user_id):
            return []
        cursor = self.collection.find({
            "user_id": ObjectId(user_id),
            "deleted": {"$ne": True}
        }).sort("date", -1)
        docs = await cursor.to_list(None)
        return [self._to_entity(d) for d in docs]

    async def get_entries_in_range(
        self, user_id: str, start_date: date, end_date: date
    ) -> List[JournalEntry]:
        """Fetch non-deleted journal entries for a user within a specific date range."""
        if not ObjectId.is_valid(user_id):
            return []
        start_dt = datetime.combine(start_date, datetime.min.time())
        end_dt = datetime.combine(end_date, datetime.max.time().replace(microsecond=0))
        cursor = self.collection.find({
            "user_id": ObjectId(user_id),
            "date": {"$gte": start_dt, "$lte": end_dt},
            "deleted": {"$ne": True}
        }).sort("date", 1)  # Chronological sort for weekly reports
        docs = await cursor.to_list(None)
        return [self._to_entity(d) for d in docs]

    async def create(self, entry: JournalEntry) -> JournalEntry:
        """Insert new journal entry."""
        doc = self._to_document(entry)
        try:
            result = await self.collection.insert_one(doc)
            entry.id = str(result.inserted_id)
            return entry
        except DuplicateKeyError as e:
            from app.exceptions.journal import DuplicateEntryException
            raise DuplicateEntryException("A journal entry already exists for this date") from e

    async def update(self, entry: JournalEntry) -> JournalEntry:
        """Replace database document with updated journal entity."""
        if not entry.id or not ObjectId.is_valid(entry.id):
            raise ValueError("Invalid journal entry ID for database update.")
        entry.updated_at = datetime.utcnow()
        doc = self._to_document(entry)
        try:
            await self.collection.replace_one({"_id": ObjectId(entry.id)}, doc)
            return entry
        except DuplicateKeyError as e:
            from app.exceptions.journal import DuplicateEntryException
            raise DuplicateEntryException("A journal entry already exists for this date") from e


    async def delete(self, entry_id: str) -> bool:
        """Soft-delete journal entry by setting deleted=True."""
        if not ObjectId.is_valid(entry_id):
            return False
        result = await self.collection.update_one(
            {"_id": ObjectId(entry_id)},
            {"$set": {
                "deleted": True,
                "deleted_at": datetime.utcnow()
            }}
        )
        return result.modified_count > 0

    async def hard_delete_by_user_and_date(self, user_id: str, entry_date: date) -> None:
        """Hard-delete any entry (including soft-deleted ones) for this user and date to prevent unique index conflicts."""
        if not ObjectId.is_valid(user_id):
            return
        date_dt = datetime.combine(entry_date, datetime.min.time())
        await self.collection.delete_many({
            "user_id": ObjectId(user_id),
            "date": date_dt
        })

