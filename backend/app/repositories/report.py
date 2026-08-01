from bson import ObjectId
from datetime import date, datetime
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List, Optional
from app.entities.weekly_report import WeeklyReport, WeeklyReportStats, WeeklyReportInsight

class ReportRepository:
    """
    Handles MongoDB persistence logic for Weekly wellbeing reports.
    Translates BSON to domain entities.
    """
    def __init__(self, db: AsyncIOMotorDatabase) -> None:
        self.collection = db["weekly_reports"]

    def _to_entity(self, doc: dict) -> WeeklyReport:
        """Translate database document to domain entity."""
        stats = doc["stats"]
        
        # Convert date timestamps
        w_start = doc["week_start"]
        if isinstance(w_start, datetime):
            w_start = w_start.date()
        w_end = doc["week_end"]
        if isinstance(w_end, datetime):
            w_end = w_end.date()

        return WeeklyReport(
            id=str(doc["_id"]),
            user_id=str(doc["user_id"]),
            week_start=w_start,
            week_end=w_end,
            generated_at=doc["generated_at"],
            stats=WeeklyReportStats(
                entry_count=stats["entry_count"],
                avg_mood=stats["avg_mood"],
                mood_by_day=stats["mood_by_day"],
                top_tags=stats["top_tags"]
            ),
            narrative=doc["narrative"],
            insights=[
                WeeklyReportInsight(type=ins["type"], text=ins["text"])
                for ins in doc.get("insights", [])
            ]
        )

    def _to_document(self, entity: WeeklyReport) -> dict:
        """Translate domain entity to database dictionary."""
        start_dt = datetime.combine(entity.week_start, datetime.min.time())
        end_dt = datetime.combine(entity.week_end, datetime.min.time())
        
        doc = {
            "user_id": ObjectId(entity.user_id),
            "week_start": start_dt,
            "week_end": end_dt,
            "generated_at": entity.generated_at,
            "stats": {
                "entry_count": entity.stats.entry_count,
                "avg_mood": entity.stats.avg_mood,
                "mood_by_day": entity.stats.mood_by_day,
                "top_tags": entity.stats.top_tags
            },
            "narrative": entity.narrative,
            "insights": [
                {"type": ins.type, "text": ins.text}
                for ins in entity.insights
            ]
        }
        if entity.id:
            doc["_id"] = ObjectId(entity.id)
        return doc

    async def get_by_week_start(self, user_id: str, week_start: date) -> Optional[WeeklyReport]:
        """Fetch report for a specific user start date."""
        if not ObjectId.is_valid(user_id):
            return None
        start_dt = datetime.combine(week_start, datetime.min.time())
        doc = await self.collection.find_one({
            "user_id": ObjectId(user_id),
            "week_start": start_dt
        })
        return self._to_entity(doc) if doc else None

    async def get_all_by_user(self, user_id: str) -> List[WeeklyReport]:
        """Fetch list of all generated weekly reports for a user sorted by week descending."""
        if not ObjectId.is_valid(user_id):
            return []
        cursor = self.collection.find({"user_id": ObjectId(user_id)}).sort("week_start", -1)
        docs = await cursor.to_list(None)
        return [self._to_entity(d) for d in docs]

    async def upsert(self, report: WeeklyReport) -> WeeklyReport:
        """Insert or replace report record mapping to compound key constraints."""
        doc = self._to_document(report)
        if report.id and ObjectId.is_valid(report.id):
            await self.collection.replace_one({"_id": ObjectId(report.id)}, doc)
        else:
            # Check by unique constraints to perform clean upsert
            existing = await self.collection.find_one({
                "user_id": ObjectId(report.user_id),
                "week_start": datetime.combine(report.week_start, datetime.min.time())
            })
            if existing:
                doc["_id"] = existing["_id"]
                await self.collection.replace_one({"_id": existing["_id"]}, doc)
                report.id = str(existing["_id"])
            else:
                result = await self.collection.insert_one(doc)
                report.id = str(result.inserted_id)
        return report
