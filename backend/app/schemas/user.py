from datetime import datetime
from pydantic import BaseModel, Field, EmailStr
from typing import Optional

class UserSettingsSchema(BaseModel):
    """Configuration settings for user UI and preferences."""
    timezone: str = Field(default="UTC", description="User preferred timezone")
    theme: str = Field(default="light", description="Preferred UI theme ('light' or 'dark')")

class UserStreakSchema(BaseModel):
    """Cached streak calculations for performance optimization."""
    current_streak: int = Field(default=0, ge=0)
    longest_streak: int = Field(default=0, ge=0)
    last_computed_date: Optional[datetime] = None

class UserBase(BaseModel):
    """Base fields shared by all user schemas."""
    email: EmailStr = Field(..., description="Valid email address")
    username: str = Field(..., min_length=3, max_length=50, description="Display username")

class UserCreate(UserBase):
    """Parameters required to register a new user."""
    password: str = Field(..., min_length=8, max_length=128, description="Strong raw password")

class UserLogin(BaseModel):
    """Credentials required to authenticate."""
    email: EmailStr = Field(...)
    password: str = Field(..., min_length=8)

class UserResponse(UserBase):
    """User account details returned by the API."""
    id: str = Field(..., description="String representation of MongoDB ObjectId")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    settings: UserSettingsSchema = Field(default_factory=UserSettingsSchema)
    streak_cache: UserStreakSchema = Field(default_factory=UserStreakSchema)

    model_config = {
        "from_attributes": True,
        "json_schema_extra": {
            "example": {
                "id": "60c72b2f9b1d8e23f0f29c48",
                "email": "user@example.com",
                "username": "wellness_seeker",
                "created_at": "2026-07-31T23:30:00Z",
                "settings": {"timezone": "UTC", "theme": "dark"},
                "streak_cache": {"current_streak": 3, "longest_streak": 5, "last_computed_date": "2026-07-31T00:00:00Z"}
            }
        }
    }
