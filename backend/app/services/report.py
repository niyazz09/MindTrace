import json
from datetime import date, datetime, timedelta
from typing import List, Optional
from app.repositories.report import ReportRepository
from app.repositories.journal import JournalRepository
from app.entities.weekly_report import WeeklyReport, WeeklyReportStats, WeeklyReportInsight
from app.ai.provider import AIProvider

class ReportService:
    """
    Business logic coordinator for the wellbeing weekly reports generation pipeline.
    Reuses daily structured analysis documents and aggregates weekly statistics before prompting the AI layer.
    """
    def __init__(
        self, 
        report_repo: ReportRepository, 
        journal_repo: JournalRepository, 
        ai_provider: AIProvider
    ) -> None:
        self.report_repo = report_repo
        self.journal_repo = journal_repo
        self.ai_provider = ai_provider

    async def get_or_generate_report(self, user_id: str, target_date: date) -> WeeklyReport:
        """
        Retrieves an existing weekly report from database cache, 
        or compiles journals and runs Groq completions to generate a new report.
        Reports are cached for 6 hours to optimize API costs.
        """
        # Calculate Monday (start) and Sunday (end) of the week for target_date
        week_start = target_date - timedelta(days=target_date.weekday())
        week_end = week_start + timedelta(days=6)

        # Check existing report cache age
        existing = await self.report_repo.get_by_week_start(user_id, week_start)
        if existing:
            age_seconds = (datetime.utcnow() - existing.generated_at).total_seconds()
            if age_seconds < 21600:  # 6 hours cache window
                return existing

        # Fetch all user journal logs recorded during the Monday-Sunday date window
        entries = await self.journal_repo.get_entries_in_range(user_id, week_start, week_end)

        # Aggregate numerical statistics
        entry_count = len(entries)
        avg_mood = sum(int(e.mood) for e in entries) / entry_count if entries else 0.0
        
        day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        mood_by_day = {d: None for d in day_names}
        for e in entries:
            day_name = e.date.strftime("%a")
            if day_name in mood_by_day:
                mood_by_day[day_name] = float(e.mood)

        tag_counts = {}
        for e in entries:
            for t in e.tags:
                tag_counts[t.value] = tag_counts.get(t.value, 0) + 1
        top_tags = [
            {"tag": tag, "count": count} 
            for tag, count in sorted(tag_counts.items(), key=lambda x: x[1], reverse=True)
        ]

        stats = WeeklyReportStats(
            entry_count=entry_count,
            avg_mood=round(avg_mood, 2),
            mood_by_day=mood_by_day,
            top_tags=top_tags
        )

        # Compile detailed prompt context summary recycling daily structured analysis results
        summary_lines = []
        for e in entries:
            analysis_str = ""
            if e.ai_analysis:
                analysis_str = (
                    f"Emotion: {e.ai_analysis.get('emotion')}, "
                    f"Stress: {e.ai_analysis.get('stress_level')}/10, "
                    f"Energy: {e.ai_analysis.get('energy_level')}/10. "
                    f"Positives: {e.ai_analysis.get('positives')}. "
                    f"Concerns: {e.ai_analysis.get('concerns')}."
                )
            summary_lines.append(
                f"- Date: {e.date} | Mood: {e.mood.name} ({int(e.mood)}/5) | Note: \"{e.note}\" | {analysis_str}"
            )
        entries_summary = "\n".join(summary_lines)

        # Query structured weekly AI report from Groq
        raw_result = await self.ai_provider.generate_weekly_report(entries_summary)
        
        # Parse the structured response
        parsed = json.loads(raw_result)
        narrative = parsed.get("narrative", "Wellbeing summary complete.")
        insights_list = parsed.get("insights", [])
        
        insights = [
            WeeklyReportInsight(type=ins["type"], text=ins["text"])
            for ins in insights_list
        ]

        # Construct and upsert the WeeklyReport domain entity
        report = WeeklyReport(
            id=existing.id if existing else None,
            user_id=user_id,
            week_start=week_start,
            week_end=week_end,
            generated_at=datetime.utcnow(),
            stats=stats,
            narrative=narrative,
            insights=insights
        )

        return await self.report_repo.upsert(report)

    async def get_user_reports(self, user_id: str) -> List[WeeklyReport]:
        """Fetch list of all weekly reports generated historically for the user."""
        return await self.report_repo.get_all_by_user(user_id)
