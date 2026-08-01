from abc import ABC, abstractmethod
from typing import AsyncGenerator, Dict, Any, List

class AIProvider(ABC):
    """
    Abstract Base Class (Interface) defining all AI capabilities for MindTrace.
    Ensures that the rest of the application remains provider-agnostic.
    """
    
    @abstractmethod
    async def generate_reflection(
        self, mood: int, mood_label: str, tags: List[str], note: str, top_insight: str
    ) -> str:
        """
        Generate a 1-2 sentence warm, empathic reflection on a daily check-in.
        """
        pass

    @abstractmethod
    async def chat_stream(
        self, 
        user_message: str, 
        history: List[Dict[str, Any]], 
        context_snapshot: Dict[str, Any],
        ai_style: str | None = None,
        ai_length: str | None = None,
        ai_tone: str | None = None
    ) -> AsyncGenerator[str, None]:
        """
        Stream a chat response token-by-token for SSE implementation.
        """
        pass


    @abstractmethod
    async def generate_weekly_report(
        self, entries_summary: str
    ) -> str:
        """
        Generate an empathic narrative summary for a weekly wellbeing report.
        """
        pass

    @abstractmethod
    async def extract_tags(self, note: str) -> List[str]:
        """
        Analyze note text and extract 1-5 custom semantic/emotional tags.
        """
        pass

    @abstractmethod
    async def generate_greeting(self, context_summary: str) -> str:
        """
        Generate a personalized, warm greeting based on user history context.
        """
        pass

    @abstractmethod
    async def analyze_text(self, note: str) -> str:
        """
        Analyze raw journal note text and automatically detect mood, tags, reflection, and analysis metrics.
        """
        pass

