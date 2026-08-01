from typing import Any
from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.api.deps import get_db, get_current_user
from app.schemas.dashboard import DashboardResponse
from app.services.dashboard import DashboardService
from app.repositories.journal import JournalRepository
from app.repositories.user import UserRepository
from app.entities.user import User

router = APIRouter()

@router.get("/", response_model=DashboardResponse)
async def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db)
) -> Any:
    """
    Fetch aggregated mood stats, logging streaks, and check-in timeline for the authenticated user.
    """
    journal_repo = JournalRepository(db)
    user_repo = UserRepository(db)
    dashboard_service = DashboardService(journal_repo, user_repo)
    return await dashboard_service.get_dashboard_data(current_user.id)
