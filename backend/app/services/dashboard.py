from datetime import date
from typing import List, Tuple, Dict
from app.repositories.journal import JournalRepository
from app.repositories.user import UserRepository
from app.entities.journal import JournalEntry
from app.schemas.dashboard import DashboardResponse, MoodDistributionSchema, TagFrequencySchema
from app.schemas.journal import JournalResponse

class DashboardService:
    """
    Business logic coordinator for the user dashboard analytics.
    Aggregates mood timelines, streak counts, and tag frequency without requiring AI processing overhead.
    """
    def __init__(self, journal_repo: JournalRepository, user_repo: UserRepository) -> None:
        self.journal_repo = journal_repo
        self.user_repo = user_repo

    async def get_dashboard_data(self, user_id: str) -> DashboardResponse:
        """Fetch all user entries and aggregate dashboard statistics dynamically."""
        entries = await self.journal_repo.get_all_entries(user_id)
        
        # Calculate streaks
        current_streak, longest_streak = self._calculate_streaks(entries)
        
        # Calculate average mood
        avg_mood = 0.0
        if entries:
            avg_mood = round(sum(int(e.mood) for e in entries) / len(entries), 2)
            
        # Extract recent entries (first 3 from date desc list)
        recent = entries[:3]
        recent_schemas = [
            JournalResponse(
                id=e.id,
                user_id=e.user_id,
                date=e.date,
                mood=e.mood,
                tags=e.tags,
                note=e.note,
                ai_reflection=e.ai_reflection,
                created_at=e.created_at,
                updated_at=e.updated_at
            ) for e in recent
        ]

        # Calculate mood distribution
        distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
        for e in entries:
            distribution[int(e.mood)] = distribution.get(int(e.mood), 0) + 1
            
        mood_dist = MoodDistributionSchema(
            mood_1=distribution[1],
            mood_2=distribution[2],
            mood_3=distribution[3],
            mood_4=distribution[4],
            mood_5=distribution[5]
        )

        # Calculate tag frequency distribution
        tag_counts: Dict[str, int] = {}
        for e in entries:
            for t in e.tags:
                tag_counts[t.value] = tag_counts.get(t.value, 0) + 1

        # Sort tags by frequency count descending
        sorted_tags = [
            TagFrequencySchema(tag=tag, count=count)
            for tag, count in sorted(tag_counts.items(), key=lambda x: x[1], reverse=True)
        ]

        return DashboardResponse(
            streak=current_streak,
            longest_streak=longest_streak,
            average_mood=avg_mood,
            recent_entries=recent_schemas,
            mood_distribution=mood_dist,
            top_tags=sorted_tags
        )

    def _calculate_streaks(self, entries: List[JournalEntry]) -> Tuple[int, int]:
        """
        Pure business calculation of current and longest consecutive journal entry streaks.
        Determined by comparing entries' normalized calendar dates.
        """
        if not entries:
            return 0, 0

        # Extract unique dates and sort descending to compute current streak
        unique_dates = sorted(list(set(e.date for e in entries)), reverse=True)
        
        today = date.today()
        latest_date = unique_dates[0]
        
        # If the latest entry is older than yesterday, current streak is broken (0)
        if (today - latest_date).days > 1:
            current_streak = 0
        else:
            current_streak = 1
            for i in range(len(unique_dates) - 1):
                diff = (unique_dates[i] - unique_dates[i+1]).days
                if diff == 1:
                    current_streak += 1
                elif diff > 1:
                    break

        # Extract unique dates and sort ascending to compute historical longest streak
        sorted_asc = sorted(list(set(e.date for e in entries)))
        longest_streak = 1
        temp_streak = 1
        
        for i in range(len(sorted_asc) - 1):
            diff = (sorted_asc[i+1] - sorted_asc[i]).days
            if diff == 1:
                temp_streak += 1
                if temp_streak > longest_streak:
                    longest_streak = temp_streak
            elif diff > 1:
                temp_streak = 1

        # Fallback safeguard in case current_streak is higher due to calculations edge cases
        if current_streak > longest_streak:
            longest_streak = current_streak
            
        return current_streak, longest_streak
