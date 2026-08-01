from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional

@dataclass
class UserSettings:
    timezone: str = "UTC"
    theme: str = "light"

@dataclass
class UserStreak:
    current_streak: int = 0
    longest_streak: int = 0
    last_computed_date: Optional[datetime] = None

@dataclass
class User:
    """
    MindTrace User Domain Entity.
    Pure database-agnostic business object.
    """
    id: Optional[str]
    email: str
    username: str
    hashed_password: str
    created_at: datetime = field(default_factory=datetime.utcnow)
    settings: UserSettings = field(default_factory=UserSettings)
    streak_cache: UserStreak = field(default_factory=UserStreak)
