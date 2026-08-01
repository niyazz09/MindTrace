from typing import Any, AsyncGenerator
from fastapi import APIRouter, Depends, status, Response
from fastapi.responses import StreamingResponse
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.api.deps import get_db, get_current_user, get_ai_provider
from app.schemas.chat import ChatSessionResponse, ChatMessageRequest
from app.services.chat import ChatService
from app.repositories.chat import ChatRepository
from app.repositories.journal import JournalRepository
from app.entities.user import User
from app.ai.provider import AIProvider

router = APIRouter()

@router.get("/session", response_model=ChatSessionResponse)
async def get_chat_session(
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Any:
    """
    Retrieve or create the active context-grounded chat session for the user.
    """
    chat_repo = ChatRepository(db)
    journal_repo = JournalRepository(db)
    chat_service = ChatService(chat_repo, journal_repo, ai_provider)
    session = await chat_service.get_or_create_session(current_user.id)
    return session

@router.post("/message")
async def send_chat_message(
    payload: ChatMessageRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> StreamingResponse:
    """
    Send a message to the emotional companion.
    Returns a Server-Sent Events (SSE) stream yielding token chunks in real-time.
    Scans prompts for crisis indicators before querying LLM.
    """
    chat_repo = ChatRepository(db)
    journal_repo = JournalRepository(db)
    chat_service = ChatService(chat_repo, journal_repo, ai_provider)
    
    async def event_generator() -> AsyncGenerator[str, None]:
        async for chunk in chat_service.handle_message_flow(
            user_id=current_user.id,
            session_id=payload.session_id,
            user_message=payload.message,
            ai_style=payload.ai_style,
            ai_length=payload.ai_length,
            ai_tone=payload.ai_tone
        ):
            # Enforce SSE formatting
            yield f"data: {chunk}\n\n"


    return StreamingResponse(event_generator(), media_type="text/event-stream")

@router.delete("/session", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
async def clear_chat_history(
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Response:
    """
    Delete the active chat session context to start a fresh thread conversation.
    """
    chat_repo = ChatRepository(db)
    journal_repo = JournalRepository(db)
    chat_service = ChatService(chat_repo, journal_repo, ai_provider)
    await chat_service.delete_active_session(current_user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
