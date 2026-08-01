from typing import List, Optional, Any
from datetime import date
from fastapi import APIRouter, Depends, status, Query, BackgroundTasks, Response
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.api.deps import get_db, get_current_user, get_ai_provider
from app.schemas.journal import JournalCreate, JournalUpdate, JournalResponse
from app.services.journal import JournalService
from app.repositories.journal import JournalRepository
from app.entities.user import User
from app.ai.provider import AIProvider

router = APIRouter()

from pydantic import BaseModel

class AnalyzeTextRequest(BaseModel):
    note: str

@router.post("/analyze-text")
async def analyze_text(
    payload: AnalyzeTextRequest,
    current_user: User = Depends(get_current_user),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Any:
    """
    Analyze raw journal notes to detect mood, tags, reflection, and metrics.
    """
    raw_result = await ai_provider.analyze_text(payload.note)
    import json
    return json.loads(raw_result)


@router.post("/", response_model=JournalResponse, status_code=status.HTTP_201_CREATED)
async def create_journal(
    entry_in: JournalCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Any:
    """
    Log a new journal check-in entry.
    Saves the journal record immediately, and schedules the AI analysis 
    reflection generation as a non-blocking background task.
    """
    journal_repo = JournalRepository(db)
    journal_service = JournalService(journal_repo, ai_provider)
    
    entry = await journal_service.create_entry(current_user.id, entry_in)
    
    # Schedule AI reflection generation asynchronously without blocking the user
    background_tasks.add_task(journal_service.analyze_journal, entry.id, current_user.id)
    
    return entry

@router.get("/", response_model=List[JournalResponse])
async def get_journals(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Any:
    """
    Fetch paged list of daily journal logs for the authenticated user, sorted date descending.
    """
    journal_repo = JournalRepository(db)
    journal_service = JournalService(journal_repo, ai_provider)
    return await journal_service.get_user_entries(current_user.id, skip=skip, limit=limit)

@router.get("/today", response_model=Optional[JournalResponse])
async def get_today_journal(
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Any:
    """
    Check if the user has logged a check-in today.
    """
    journal_repo = JournalRepository(db)
    journal_service = JournalService(journal_repo, ai_provider)
    
    today_date = date.today()
    return await journal_service.get_entry_by_date(current_user.id, today_date)

@router.get("/{entry_id}", response_model=JournalResponse)
async def get_journal_by_id(
    entry_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Any:
    """
    Retrieve a specific journal log by ID. Enforces ownership permissions.
    """
    journal_repo = JournalRepository(db)
    journal_service = JournalService(journal_repo, ai_provider)
    return await journal_service.get_entry_by_id(current_user.id, entry_id)

@router.patch("/{entry_id}", response_model=JournalResponse)
async def update_journal(
    entry_id: str,
    entry_up: JournalUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Any:
    """
    Update details (mood, tags, or note) of an existing check-in log.
    Enforces ownership permissions.
    """
    journal_repo = JournalRepository(db)
    journal_service = JournalService(journal_repo, ai_provider)
    return await journal_service.update_entry(current_user.id, entry_id, entry_up)

@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
async def delete_journal(
    entry_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Response:
    """
    Soft-delete a specific journal check-in entry. Enforces ownership permissions.
    """
    journal_repo = JournalRepository(db)
    journal_service = JournalService(journal_repo, ai_provider)
    await journal_service.delete_entry(current_user.id, entry_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
