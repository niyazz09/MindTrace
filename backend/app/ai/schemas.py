from pydantic import BaseModel, Field
from typing import List

class JournalAnalysis(BaseModel):
    """Structured emotional metrics extracted from journal text."""
    emotion: str = Field(..., description="Primary detected emotion in lowercase (e.g. anxiety, joy, anger, loneliness)")
    stress_level: int = Field(..., ge=1, le=10, description="Stress index from 1 to 10 (1 = calm, 10 = extreme panic)")
    energy_level: int = Field(..., ge=1, le=10, description="Energy/vitality index from 1 to 10 (1 = exhausted, 10 = vibrant)")
    positives: List[str] = Field(default_factory=list, description="Key positive moments, gratitude callouts, or healthy choices")
    concerns: List[str] = Field(default_factory=list, description="Anxieties, stressors, worries, or red flags mentioned")
    recommendations: List[str] = Field(default_factory=list, description="1-2 gentle, non-clinical wellbeing suggestions (e.g., breath-work, walking)")

class JournalAIResult(BaseModel):
    """Raw structured model wrapper combining warm reflection text with numerical metrics."""
    reflection: str = Field(..., description="A warm, supportive, 1-2 sentence empathic reflection addressing the user directly. Never diagnostic.")
    analysis: JournalAnalysis

class WeeklyReportInsightAISchema(BaseModel):
    """Represents a structured weekly highlight or pattern observation from AI."""
    type: str = Field(..., description="Pattern type ('success' = highlight, 'warning' = watch-out, 'stress' = stress triggers)")
    text: str = Field(..., description="Description of trend and gentle, actionable recommendation")

class WeeklyReportAIResult(BaseModel):
    """Structured output expected from the LLM when summarizing weekly wellbeing logs."""
    narrative: str = Field(..., description="Empathic 3-4 sentence narrative summary of their emotional arc and trends during the week.")
    insights: List[WeeklyReportInsightAISchema] = Field(default_factory=list, description="List of positive observations and potential warnings.")

class JournalAITextAnalysisResult(BaseModel):
    """Structured model wrapper for complete check-in note analysis, automatically detecting mood and tags."""
    mood: int = Field(..., ge=1, le=5, description="Detected mood rating from 1 to 5")
    tags: List[str] = Field(default_factory=list, description="Detected activity/wellbeing tags")
    reflection: str = Field(..., description="Warm reflection response paragraph")
    analysis: JournalAnalysis

