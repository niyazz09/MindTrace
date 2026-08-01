from bson import ObjectId
from typing import AsyncGenerator, Dict, Any, List
from app.repositories.chat import ChatRepository
from app.repositories.journal import JournalRepository
from app.ai.provider import AIProvider
from app.ai.context_builder import build_user_context_summary
from app.utils.crisis_detection import scan_for_crisis
from app.exceptions.database import ResourceNotFoundException

class ChatService:
    """
    Business logic coordinator for the MindTrace AI emotional companion chat system.
    Orchestrates session creation, context snapshot injection, crisis checks, and streaming completions.
    """
    def __init__(
        self, 
        chat_repo: ChatRepository, 
        journal_repo: JournalRepository, 
        ai_provider: AIProvider
    ) -> None:
        self.chat_repo = chat_repo
        self.journal_repo = journal_repo
        self.ai_provider = ai_provider

    async def get_or_create_session(self, user_id: str) -> dict:
        """
        Setup or retrieve the active session for a user.
        Generates a context-aware greeting on initial session load.
        """
        session = await self.chat_repo.get_active_session(user_id)
        if session:
            # Convert ObjectId mapping for schemas validation compatibility
            session["id"] = str(session["_id"])
            session["user_id"] = str(session["user_id"])
            return session

        # Retrieve entries history to ground greeting prompt
        entries = await self.journal_repo.get_all_entries(user_id)
        context_summary = build_user_context_summary(entries)
        
        # Generate personalized context-aware greeting
        greeting = await self.ai_provider.generate_greeting(context_summary)

        # Assemble context snapshot variables for persistent session prompting
        total_logs = len(entries)
        avg_mood = sum(int(e.mood) for e in entries) / total_logs if entries else 0.0
        snapshot = {
            "entry_count": total_logs,
            "avg_mood": round(avg_mood, 2),
            "top_insight": "stable patterns", # Default fallback
            "summary_text": context_summary
        }

        new_session = await self.chat_repo.create_session(user_id, greeting, snapshot)
        new_session["id"] = str(new_session["_id"])
        new_session["user_id"] = str(new_session["user_id"])
        return new_session

    async def handle_message_flow(
        self, 
        user_id: str, 
        session_id: str, 
        user_message: str,
        ai_style: str | None = None,
        ai_length: str | None = None,
        ai_tone: str | None = None
    ) -> AsyncGenerator[str, None]:
        """
        Coordinates message logic. Scans for crisis words, registers message history,
        streams AI completions chunk-by-chunk, and updates chat database records.
        """
        # Retrieve session and verify ownership permissions
        session = await self.chat_repo.collection.find_one({"_id": ObjectId(session_id)})
        if not session or str(session["user_id"]) != user_id:
            raise ResourceNotFoundException("Chat session not found or unauthorized access.")

        # 1. Crisis keyword detection scan
        if scan_for_crisis(user_message):
            # Save user message flagged as crisis
            await self.chat_repo.add_message(session_id, "user", user_message, crisis_flagged=True)
            # Save model intervention metadata flag instead of hardcoded text
            await self.chat_repo.add_message(session_id, "model", "[CRISIS_INTERVENTION]", crisis_flagged=True)
            yield "[CRISIS_DETECTED]"
            return

        # Register standard user message
        await self.chat_repo.add_message(session_id, "user", user_message)

        # Build message context history (last 10 messages for conversation thread buffer)
        messages_history = session.get("messages", [])[-10:]
        context_snapshot = session.get("context_snapshot", {})

        # Query provider stream generator
        full_response_chunks = []
        async for chunk in self.ai_provider.chat_stream(
            user_message=user_message,
            history=messages_history,
            context_snapshot=context_snapshot,
            ai_style=ai_style,
            ai_length=ai_length,
            ai_tone=ai_tone
        ):
            full_response_chunks.append(chunk)
            yield chunk


        # Persist full completed response once stream finishes
        completed_response = "".join(full_response_chunks)
        await self.chat_repo.add_message(session_id, "model", completed_response)

    async def delete_active_session(self, user_id: str) -> None:
        """Clear all active sessions, resetting conversational context."""
        await self.chat_repo.clear_sessions(user_id)
