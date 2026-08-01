from typing import Any, List, Optional
from datetime import date
from fastapi import APIRouter, Depends, status, Query
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.api.deps import get_db, get_current_user, get_ai_provider
from app.schemas.report import WeeklyReportResponse
from app.services.report import ReportService
from app.repositories.report import ReportRepository
from app.repositories.journal import JournalRepository
from app.entities.user import User
from app.ai.provider import AIProvider

router = APIRouter()

@router.post("/weekly", response_model=WeeklyReportResponse)
async def generate_weekly_report(
    target_date: Optional[date] = Query(None, description="Any calendar date within the target report week (YYYY-MM-DD)"),
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Any:
    """
    Generate or retrieve a cached weekly wellbeing report.
    Defaults to the current calendar date if target_date is not specified.
    """
    report_repo = ReportRepository(db)
    journal_repo = JournalRepository(db)
    report_service = ReportService(report_repo, journal_repo, ai_provider)
    
    query_date = target_date or date.today()
    report = await report_service.get_or_generate_report(current_user.id, query_date)
    return report

@router.get("/", response_model=List[WeeklyReportResponse])
async def get_weekly_reports(
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
    ai_provider: AIProvider = Depends(get_ai_provider)
) -> Any:
    """
    Fetch a complete list of historically generated weekly wellbeing reports for the user.
    """
    report_repo = ReportRepository(db)
    journal_repo = JournalRepository(db)
    report_service = ReportService(report_repo, journal_repo, ai_provider)
    return await report_service.get_user_reports(current_user.id)
