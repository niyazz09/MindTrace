from dataclasses import dataclass, field
from datetime import date, datetime
from typing import List, Dict, Optional, Any

@dataclass
class WeeklyReportStats:
    """Numerical summaries of the user's wellbeing during the week."""
    entry_count: int
    avg_mood: float
    mood_by_day: Dict[str, Optional[float]]  # e.g., {"Mon": 4.0, "Tue": None, ...}
    top_tags: List[Dict[str, Any]]           # e.g., [{"tag": "social", "count": 2}]

@dataclass
class WeeklyReportInsight:
    """Actionable warning, highlight, or emotional pattern observation."""
    type: str  # 'success' | 'warning' | 'stress'
    text: str

@dataclass
class WeeklyReport:
    """
    MindTrace Weekly Report Domain Entity.
    Pure database-agnostic business object.
    """
    id: Optional[str]
    user_id: str
    week_start: date
    week_end: date
    generated_at: datetime
    stats: WeeklyReportStats
    narrative: str
    insights: List[WeeklyReportInsight] = field(default_factory=list)
