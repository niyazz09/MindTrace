import datetime as dt
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from app.shared.enums import MoodScale, TagEnum
from app.constants.journal import MAX_NOTE_LENGTH

class JournalBase(BaseModel):
    """Core parameters shared across check-in logs."""
    date: dt.date = Field(..., description="Calendar date of check-in (YYYY-MM-DD)")
    mood: MoodScale = Field(..., description="Daily mood rating index (1 to 5)")
    tags: List[TagEnum] = Field(..., description="Collection of wellbeing tags")
    note: str = Field(..., max_length=MAX_NOTE_LENGTH, description="Personal reflection journal note")

class JournalCreate(JournalBase):
    """Input payload when logging a check-in."""
    pass

class JournalUpdate(BaseModel):
    """Input payload when patching a check-in."""
    mood: Optional[MoodScale] = Field(None, description="Update daily mood score")
    tags: Optional[List[TagEnum]] = Field(None, description="Update collection of tags")
    note: Optional[str] = Field(None, max_length=MAX_NOTE_LENGTH, description="Update journal thoughts")

class JournalResponse(JournalBase):
    """Journal details returned by the API."""
    id: str = Field(..., description="String representation of MongoDB ObjectId")
    user_id: str = Field(..., description="Owner user identifier")
    ai_reflection: Optional[str] = Field(None, description="AI-generated reflection response")
    ai_analysis: Optional[Dict[str, Any]] = Field(None, description="Structured emotional analysis metadata")
    created_at: dt.datetime
    updated_at: dt.datetime

    model_config = {
        "from_attributes": True,
        "json_schema_extra": {
            "example": {
                "id": "60c72b2f9b1d8e23f0f29c49",
                "user_id": "60c72b2f9b1d8e23f0f29c48",
                "date": "2026-07-31",
                "mood": 4,
                "tags": ["social", "sleep"],
                "note": "Had a restful night and met a friend for lunch.",
                "ai_reflection": "It sounds like connecting with others and getting good rest supported your mood. Keep it up!",
                "ai_analysis": {
                    "emotion": "contentment",
                    "stress_level": 2,
                    "energy_level": 7,
                    "positives": ["Lunch with Sarah", "Got good rest"],
                    "concerns": [],
                    "recommendations": ["Enjoy the evening quiet, maybe read a book."]
                },
                "created_at": "2026-07-31T23:30:00Z",
                "updated_at": "2026-07-31T23:30:00Z"
            }
        }
    }
