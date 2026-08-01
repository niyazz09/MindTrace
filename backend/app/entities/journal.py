from dataclasses import dataclass, field
from datetime import date, datetime
from typing import List, Optional, Dict, Any
from app.shared.enums import MoodScale, TagEnum

@dataclass
class JournalEntry:
    """
    MindTrace Journal Entry Domain Entity.
    Pure database-agnostic business object.
    Includes soft-delete fields and parsed AI structured analysis data.
    """
    id: Optional[str]
    user_id: str
    date: date
    mood: MoodScale
    tags: List[TagEnum] = field(default_factory=list)
    note: str = ""
    ai_reflection: Optional[str] = None
    ai_analysis: Optional[Dict[str, Any]] = None  # Holds parsed JournalAnalysis dict properties
    deleted: bool = False
    deleted_at: Optional[datetime] = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)
