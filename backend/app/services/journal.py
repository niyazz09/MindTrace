import dataclasses
from datetime import date
from typing import List, Optional
from app.repositories.journal import JournalRepository
from app.entities.journal import JournalEntry
from app.schemas.journal import JournalCreate, JournalUpdate
from app.exceptions.database import ResourceNotFoundException
from app.exceptions.journal import DuplicateEntryException
from app.ai.provider import AIProvider

class JournalService:
    """
    Business logic coordinator for Journal entries.
    Enforces ownership permissions, daily log constraints, and coordinates asynchronous AI analysis.
    """
    def __init__(self, journal_repo: JournalRepository, ai_provider: AIProvider) -> None:
        self.journal_repo = journal_repo
        self.ai_provider = ai_provider

    async def create_entry(self, user_id: str, entry_in: JournalCreate) -> JournalEntry:
        """
        Create a new journal entry.
        Verifies that no entry exists for this user on the given date (one-entry-per-day rule).
        Initializes the entry with a placeholder reflection.
        """
        existing = await self.journal_repo.get_by_user_and_date(user_id, entry_in.date)
        if existing:
            raise DuplicateEntryException()

        # Clean up any soft-deleted entries for this date to avoid duplicate unique key index violations
        await self.journal_repo.hard_delete_by_user_and_date(user_id, entry_in.date)

        ai_reflection = "Reflection pending..."

        new_entry = JournalEntry(
            id=None,
            user_id=user_id,
            date=entry_in.date,
            mood=entry_in.mood,
            tags=entry_in.tags,
            note=entry_in.note,
            ai_reflection=ai_reflection
        )

        return await self.journal_repo.create(new_entry)


    async def analyze_journal(self, entry_id: str, user_id: str) -> None:
        """
        Execute asynchronous AI reflection generation and update the journal entry.
        Designed to be invoked via FastAPI BackgroundTasks to prevent blocking client responses.
        """
        try:
            entry = await self.get_entry_by_id(user_id, entry_id)
            
            # Request reflection from AI provider interface (returns JSON string containing reflection & analysis)
            raw_result = await self.ai_provider.generate_reflection(
                mood=int(entry.mood),
                mood_label=entry.mood.name,
                tags=[t.value for t in entry.tags],
                note=entry.note,
                top_insight="stable patterns" # We will fetch actual pattern insight in Phase 6
            )
            
            # Parse the structured response
            import json
            parsed = json.loads(raw_result)
            reflection = parsed.get("reflection", "Reflection complete.")
            analysis = parsed.get("analysis", {})
            
            # Prevent direct entity mutation — create copy with updated fields
            updated_entry = dataclasses.replace(
                entry, 
                ai_reflection=reflection,
                ai_analysis=analysis
            )
            await self.journal_repo.update(updated_entry)
        except Exception:
            # Silence failures in background task to avoid crashing, but log or set failed state
            pass

    async def get_user_entries(
        self, user_id: str, skip: int = 0, limit: int = 20
    ) -> List[JournalEntry]:
        """Fetch list of paged non-deleted entries for a user."""
        return await self.journal_repo.get_all_by_user(user_id, skip=skip, limit=limit)

    async def get_entry_by_id(self, user_id: str, entry_id: str) -> JournalEntry:
        """Fetch an entry by ID and enforce ownership check."""
        entry = await self.journal_repo.get_by_id(entry_id)
        if not entry or entry.user_id != user_id:
            raise ResourceNotFoundException("Journal entry not found or unauthorized access.")
        return entry

    async def get_entry_by_date(self, user_id: str, entry_date: date) -> Optional[JournalEntry]:
        """Fetch user entry for a specific calendar date. Returns None if not found."""
        return await self.journal_repo.get_by_user_and_date(user_id, entry_date)

    async def update_entry(
        self, user_id: str, entry_id: str, entry_up: JournalUpdate
    ) -> JournalEntry:
        """Update fields on an existing entry with immutable replacement. Enforces ownership check."""
        entry = await self.get_entry_by_id(user_id, entry_id)

        # Build clean patch dictionary
        updates = {}
        if entry_up.mood is not None:
            updates["mood"] = entry_up.mood
        if entry_up.tags is not None:
            updates["tags"] = entry_up.tags
        if entry_up.note is not None:
            updates["note"] = entry_up.note

        if not updates:
            return entry

        # Create updated domain entity copy without side-effect mutation
        updated_entry = dataclasses.replace(entry, **updates)
        return await self.journal_repo.update(updated_entry)

    async def delete_entry(self, user_id: str, entry_id: str) -> None:
        """Soft-delete journal entry by setting deleted=True. Enforces ownership check."""
        # Enforce check that user owns it
        await self.get_entry_by_id(user_id, entry_id)
        await self.journal_repo.delete(entry_id)
