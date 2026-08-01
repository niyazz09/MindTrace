import json
import logging
from typing import AsyncGenerator, Dict, Any, List
from groq import AsyncGroq
from .provider import AIProvider
from .schemas import JournalAIResult, WeeklyReportAIResult, JournalAITextAnalysisResult
from .parser import parse_json_response
from .prompts import CHAT_SYSTEM_PROMPT_TEMPLATE, GREETING_SYSTEM_PROMPT
from app.core.config import settings
from app.constants.ai import DEFAULT_AI_MODEL, DEFAULT_TEMPERATURE

logger = logging.getLogger("uvicorn.error")

SYSTEM_REFLECT_PROMPT = """You are MindTrace, a warm, empathetic, and non-clinical wellbeing companion.
Analyze the user's check-in log and output a JSON response containing:
1. "reflection": A supportive, direct, 1-2 sentence reflection addressing their state. Never use clinical terms or diagnose conditions.
2. "analysis": A structured object with:
   - "emotion": Primary emotion detected in lowercase (e.g. contentment, anxiety, exhaustion, joy)
   - "stress_level": Integer score between 1 (relaxed) and 10 (panic)
   - "energy_level": Integer score between 1 (depleted) and 10 (vibrant)
   - "positives": List of positive highlights, healthy choices, or expressions of gratitude
   - "concerns": List of worries, anxieties, physical issues, or stress sources
   - "recommendations": 1-2 gentle, non-clinical wellbeing suggestions (breath-work, walks, hydration)

You must output ONLY valid JSON matching this schema. Do not add any conversational text outside the JSON object.
"""

SYSTEM_WEEKLY_REPORT_PROMPT = """You are MindTrace, a warm, supportive emotional wellbeing analyst.
Analyze the user's weekly check-in logs and generate a structured JSON wellbeing report containing:
1. "narrative": A comforting, empathic 3-4 sentence narrative summarizing their emotional arc and trends this week. Never diagnose or prescribe clinical solutions.
2. "insights": A list of structured items, each containing:
   - "type": One of 'success' (positive highlight), 'warning' (observation to watch out for), or 'stress' (stress triggers).
   - "text": A gentle, actionable wellbeing suggestion or reflection based on the week's patterns.

You must output ONLY valid JSON matching this schema. Do not add any conversational text outside the JSON object.
"""

SYSTEM_ANALYZE_TEXT_PROMPT = """You are MindTrace, a warm, empathetic, and non-clinical wellbeing companion.
Analyze the user's raw journal check-in text note and automatically detect their mood, tags, reflection, and analysis details.
You must output a JSON response containing:
1. "mood": An integer score between 1 (struggling) and 5 (excellent) reflecting their overall emotional state.
2. "tags": A list of activities/themes detected, chosen strictly from: ["work", "sleep", "social", "family", "exams", "health", "other"].
3. "reflection": A supportive, direct, 1-2 sentence reflection addressing their state. Never use clinical terms or diagnose conditions.
4. "analysis": A structured object with:
   - "emotion": Primary emotion detected in lowercase (e.g. contentment, anxiety, exhaustion, joy)
   - "stress_level": Integer score between 1 (relaxed) and 10 (panic)
   - "energy_level": Integer score between 1 (depleted) and 10 (vibrant)
   - "positives": List of positive highlights, healthy choices, or expressions of gratitude
   - "concerns": List of worries, anxieties, physical issues, or stress sources
   - "recommendations": 1-2 gentle, non-clinical wellbeing suggestions (breath-work, walks, hydration)

You must output ONLY valid JSON matching this schema. Do not add any conversational text outside the JSON object.
"""


class GroqProvider(AIProvider):
    """
    Production-grade Groq Cloud provider implementation.
    Includes automated fallback to mock responses in local development environments
    to simplify deployment testing without forcing instant key setups.
    """
    def __init__(self) -> None:
        self.api_key = settings.GROQ_API_KEY
        self.is_mock = self.api_key in ("mock-or-actual-key", "your-groq-api-key-here", "")
        
        if not self.is_mock:
            self.client = AsyncGroq(api_key=self.api_key)
        else:
            logger.warning("Groq API key not configured. GroqProvider running in local MOCK mode.")

    async def generate_reflection(
        self, mood: int, mood_label: str, tags: List[str], note: str, top_insight: str
    ) -> str:
        """
        Queries Groq Cloud API requesting structured JSON containing reflections and numerical metrics.
        Returns a serialized JSON string containing BOTH the reflection and metrics.
        """
        if self.is_mock:
            return self._get_mock_reflection(mood, tags, note)

        prompt = f"""User check-in log:
- User reported mood index: {mood}/5 ({mood_label})
- Selected tags: {tags}
- Journal Note: "{note}"
- Historical insight trends: "{top_insight}"
"""
        try:
            chat_completion = await self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": SYSTEM_REFLECT_PROMPT},
                    {"role": "user", "content": prompt}
                ],
                model=DEFAULT_AI_MODEL if DEFAULT_AI_MODEL else "llama-3.3-70b-versatile",
                temperature=DEFAULT_TEMPERATURE,
                response_format={"type": "json_object"}
            )
            raw_response = chat_completion.choices[0].message.content
            
            # Parse and validate schema matching constraints
            result = parse_json_response(raw_response, JournalAIResult)
            if result:
                return result.model_dump_json()
                
            raise ValueError("Groq returned invalid JSON schema.")
        except Exception as e:
            logger.error(f"Groq API reflection query failed: {e}. Falling back to mock fallback.")
            return self._get_mock_reflection(mood, tags, note)

    async def chat_stream(
        self, user_message: str, history: List[Dict[str, Any]], context_snapshot: Dict[str, Any]
    ) -> AsyncGenerator[str, None]:
        """Streams back raw response tokens from the Llama model asynchronously."""
        if self.is_mock:
            yield "Hello seeker! "
            yield "This is a streaming mock response from the MindTrace companion."
            return

        # Format system prompt using structured user context history summary
        system_prompt = CHAT_SYSTEM_PROMPT_TEMPLATE.format(context_snapshot=context_snapshot)
        
        messages = [{"role": "system", "content": system_prompt}]
        for msg in history:
            role = "assistant" if msg["role"] == "model" else "user"
            messages.append({"role": role, "content": msg["content"]})
            
        messages.append({"role": "user", "content": user_message})
        
        try:
            chat_completion = await self.client.chat.completions.create(
                messages=messages,
                model=DEFAULT_AI_MODEL if DEFAULT_AI_MODEL else "llama-3.3-70b-versatile",
                temperature=DEFAULT_TEMPERATURE,
                stream=True
            )
            async for chunk in chat_completion:
                delta = chunk.choices[0].delta.content
                if delta:
                    yield delta
        except Exception as e:
            logger.error(f"Groq chat stream completion failed: {e}")
            yield "I'm having a little trouble connecting right now, but I am here holding space for you."

    async def generate_greeting(self, context_summary: str) -> str:
        """Generate a personalized, warm greeting based on user history context."""
        if self.is_mock:
            return "Welcome back. I've been reflecting on your recent logs. I noticed that you've been practicing self-reflection consistently. How are you holding up today?"

        try:
            chat_completion = await self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": GREETING_SYSTEM_PROMPT},
                    {"role": "user", "content": f"User history context summary:\n{context_summary}"}
                ],
                model=DEFAULT_AI_MODEL if DEFAULT_AI_MODEL else "llama-3.3-70b-versatile",
                temperature=DEFAULT_TEMPERATURE
            )
            return chat_completion.choices[0].message.content.strip()
        except Exception as e:
            logger.error(f"Groq greeting generation failed: {e}")
            return "Hello, I'm your MindTrace companion. I'm here to hold space for you. How are you feeling today?"

    async def generate_weekly_report(self, entries_summary: str) -> str:
        """
        Query Groq Cloud requesting structured weekly narrative and insights.
        Returns a serialized JSON string matching WeeklyReportAIResult.
        """
        if self.is_mock:
            return self._get_mock_weekly_report()

        try:
            chat_completion = await self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": SYSTEM_WEEKLY_REPORT_PROMPT},
                    {"role": "user", "content": f"User's weekly entries logs:\n{entries_summary}"}
                ],
                model=DEFAULT_AI_MODEL if DEFAULT_AI_MODEL else "llama-3.3-70b-versatile",
                temperature=DEFAULT_TEMPERATURE,
                response_format={"type": "json_object"}
            )
            raw_response = chat_completion.choices[0].message.content
            
            result = parse_json_response(raw_response, WeeklyReportAIResult)
            if result:
                return result.model_dump_json()
                
            raise ValueError("Groq returned invalid weekly report JSON schema.")
        except Exception as e:
            logger.error(f"Groq weekly report generation failed: {e}. Falling back to mock.")
            return self._get_mock_weekly_report()

    def _get_mock_weekly_report(self) -> str:
        """Provide a static mock weekly report JSON response."""
        result = WeeklyReportAIResult(
            narrative="You had a balanced, reflective week. Engaging in social events consistently boosted your energy and mood scores. While Tuesday saw a dip due to workload stress, you recovered stability by prioritizing quiet self-care on Thursday night.",
            insights=[
                {"type": "success", "text": "Social connections consistently correlated with mood boosts. Keep scheduling Sarah-dinners!"},
                {"type": "warning", "text": "Tuesday workload stress lowered your energy levels. Try taking mini-breaks during work sprints."}
            ]
        )
        return result.model_dump_json()

    async def extract_tags(self, note: str) -> List[str]:
        return ["calm"]

    def _get_mock_reflection(self, mood: int, tags: List[str], note: str) -> str:
        """Provide a static mock structured response matching the domain schema shape."""
        reflection_text = "Thank you for logging your thoughts today. It is always helpful to hold space for self-reflection."
        if mood <= 2:
            reflection_text = "It sounds like you had a heavier day today. Remember to be gentle with yourself and take a quiet moment to breathe."
        elif "social" in tags:
            reflection_text = "I'm glad you spent time connecting with others today; nurturing social circles is wonderful for wellbeing."

        result = JournalAIResult(
            reflection=reflection_text,
            analysis={
                "emotion": "heaviness" if mood <= 2 else "contentment",
                "stress_level": 7 if mood <= 2 else 3,
                "energy_level": 4 if mood <= 2 else 7,
                "positives": ["Checked in", "Shared thoughts"],
                "concerns": ["Exam anxiety" if "exams" in tags else "Stressful day"],
                "recommendations": ["Try 4-7-8 box breathing for 2 minutes."]
            }
        )
        return result.model_dump_json()

    async def analyze_text(self, note: str) -> str:
        """
        Queries Groq Cloud API requesting structured JSON containing mood, tags, reflection, and analysis metrics.
        Returns a serialized JSON string containing the results.
        """
        if self.is_mock:
            return self._get_mock_text_analysis(note)

        prompt = f"""Journal note text:
"{note}"
"""
        try:
            chat_completion = await self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": SYSTEM_ANALYZE_TEXT_PROMPT},
                    {"role": "user", "content": prompt}
                ],
                model=DEFAULT_AI_MODEL if DEFAULT_AI_MODEL else "llama-3.3-70b-versatile",
                temperature=DEFAULT_TEMPERATURE,
                response_format={"type": "json_object"}
            )
            raw_response = chat_completion.choices[0].message.content
            
            # Parse and validate schema matching constraints
            result = parse_json_response(raw_response, JournalAITextAnalysisResult)
            if result:
                return result.model_dump_json()
                
            raise ValueError("Groq returned invalid JSON schema.")
        except Exception as e:
            logger.error(f"Groq API analyze_text query failed: {e}. Falling back to mock fallback.")
            return self._get_mock_text_analysis(note)

    def _get_mock_text_analysis(self, note: str) -> str:
        """Provide a dynamic mock response for check-in analysis when API key is missing."""
        mood = 3
        tags = ["other"]
        note_lower = note.lower()
        if "sleep" in note_lower or "tired" in note_lower or "exhausted" in note_lower:
            tags.append("sleep")
        if "friend" in note_lower or "social" in note_lower or "party" in note_lower:
            tags.append("social")
        if "work" in note_lower or "job" in note_lower or "office" in note_lower:
            tags.append("work")
        if "exam" in note_lower or "test" in note_lower or "study" in note_lower:
            tags.append("exams")
            
        if any(w in note_lower for w in ["sad", "bad", "struggling", "depressed", "anxious", "stress"]):
            mood = 2
        elif any(w in note_lower for w in ["happy", "good", "great", "excellent", "vibrant", "wonderful"]):
            mood = 4
            
        reflection_text = "Thank you for sharing your thoughts today. Reflecting on your daily experience builds emotional clarity."
        if mood == 2:
            reflection_text = "It sounds like today brought some heavier challenges. Remember to take gentle breaths and be kind to yourself."
        elif mood >= 4:
            reflection_text = "I'm so glad to hear you're experiencing a brighter state today! Let's cherish these positive moments."
            
        result = JournalAITextAnalysisResult(
            mood=mood,
            tags=tags,
            reflection=reflection_text,
            analysis={
                "emotion": "heaviness" if mood <= 2 else ("contentment" if mood >= 4 else "neutrality"),
                "stress_level": 6 if mood <= 2 else 3,
                "energy_level": 4 if mood <= 2 else 7,
                "positives": ["Expressed thoughts"],
                "concerns": ["Heavier emotional indicators" if mood <= 2 else "None noted"],
                "recommendations": ["Take a short 5-minute quiet walk or stretch."]
            }
        )
        return result.model_dump_json()

