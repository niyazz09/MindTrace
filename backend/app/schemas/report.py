from datetime import date, datetime
from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any

class WeeklyReportStatsSchema(BaseModel):
    """Pydantic model validating weekly wellbeing numbers."""
    entry_count: int = Field(..., ge=0)
    avg_mood: float = Field(..., ge=0.0, le=5.0)
    mood_by_day: Dict[str, Optional[float]]
    top_tags: List[Dict[str, Any]] = Field(default_factory=list)

class WeeklyReportInsightSchema(BaseModel):
    """Pydantic model validating warning/success indicators."""
    type: str = Field(..., description="Type of pattern ('success', 'warning', 'stress')")
    text: str = Field(..., description="Actionable suggestion text")

class WeeklyReportResponse(BaseModel):
    """Wellbeing analytics report payload returnable by the API."""
    id: str = Field(..., description="String representation of MongoDB ObjectId")
    user_id: str = Field(..., description="Owner user identifier")
    week_start: date = Field(..., description="Monday of the report week")
    week_end: date = Field(..., description="Sunday of the report week")
    generated_at: datetime
    stats: WeeklyReportStatsSchema
    narrative: str = Field(..., description="Empathetic narrative summary of emotional trends")
    insights: List[WeeklyReportInsightSchema] = Field(default_factory=list)

    model_config = {
        "from_attributes": True,
        "json_schema_extra": {
            "example": {
                "id": "60c72b2f9b1d8e23f0f29c50",
                "user_id": "60c72b2f9b1d8e23f0f29c48",
                "week_start": "2026-07-27",
                "week_end": "2026-08-02",
                "generated_at": "2026-08-01T00:00:00Z",
                "stats": {
                    "entry_count": 5,
                    "avg_mood": 3.8,
                    "mood_by_day": {"Mon": 4.0, "Tue": 3.0, "Wed": None, "Thu": 4.0, "Fri": 5.0, "Sat": 3.0, "Sun": None},
                    "top_tags": [{"tag": "social", "count": 3}, {"tag": "sleep", "count": 2}]
                },
                "narrative": "You had a balanced week with strong energy levels. Connecting with friends brought positive highlights, though stress rose on Tuesday due to exam worries.",
                "insights": [
                    {"type": "success", "text": "Great job prioritizing rest on nights when social activities ran late."},
                    {"type": "warning", "text": "Notice how skipping lunch on Tuesday correlated with a lower mood score."}
                ]
            }
        }
    }
