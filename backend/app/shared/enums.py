from enum import Enum, IntEnum

class MoodScale(IntEnum):
    """Standardized mood mapping scale (1-5)."""
    STRUGGLING = 1
    LOW = 2
    OKAY = 3
    GOOD = 4
    EXCELLENT = 5

class TagEnum(str, Enum):
    """Standard tags allowed for daily journal check-in validation."""
    WORK = "work"
    SLEEP = "sleep"
    SOCIAL = "social"
    FAMILY = "family"
    EXAMS = "exams"
    HEALTH = "health"
    OTHER = "other"
