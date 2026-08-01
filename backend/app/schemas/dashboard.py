from pydantic import BaseModel, Field
from typing import List
from app.schemas.journal import JournalResponse

class MoodDistributionSchema(BaseModel):
    """Frequency count for each mood scale representation."""
    mood_1: int = Field(default=0, ge=0)
    mood_2: int = Field(default=0, ge=0)
    mood_3: int = Field(default=0, ge=0)
    mood_4: int = Field(default=0, ge=0)
    mood_5: int = Field(default=0, ge=0)

class TagFrequencySchema(BaseModel):
    """Frequency mapping container for tags."""
    tag: str
    count: int = Field(..., ge=0)

class DashboardResponse(BaseModel):
    """Combined dashboard statistics and timeline logs."""
    streak: int = Field(..., ge=0, description="Current daily log streak")
    longest_streak: int = Field(..., ge=0, description="Longest consecutive log streak")
    average_mood: float = Field(..., ge=0.0, le=5.0, description="Average user mood")
    recent_entries: List[JournalResponse] = Field(default_factory=list, description="3 most recent check-ins")
    mood_distribution: MoodDistributionSchema = Field(default_factory=MoodDistributionSchema)
    top_tags: List[TagFrequencySchema] = Field(default_factory=List, description="Frequency counts for tags")
