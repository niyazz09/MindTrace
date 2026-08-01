from typing import List
from app.entities.journal import JournalEntry

def build_user_context_summary(entries: List[JournalEntry]) -> str:
    """
    Synthesize journal entries and structured AI analysis metadata into a 
    condensed text summary representing the user's emotional grounding context.
    Reuses structural metrics to optimize LLM prompting sizes.
    """
    if not entries:
        return "The user has not logged any daily check-ins yet."

    total_logs = len(entries)
    avg_mood = sum(int(e.mood) for e in entries) / total_logs
    
    # Extract last 3 entries for short-term timeline detail
    recent_entries = entries[:3]
    recent_str_list = []
    for e in recent_entries:
        analysis_str = ""
        if e.ai_analysis:
            analysis_str = f"Analysis - Emotion: {e.ai_analysis.get('emotion')}, Stress: {e.ai_analysis.get('stress_level')}/10, Energy: {e.ai_analysis.get('energy_level')}/10."
            
        recent_str_list.append(
            f"- Date: {e.date} | Mood: {e.mood.name} ({int(e.mood)}/5) | Tags: {[t.value for t in e.tags]} | Note: \"{e.note[:120]}...\" | {analysis_str}"
        )
        
    recent_entries_str = "\n".join(recent_str_list)

    # Aggregate emotional trends using the structured ai_analysis fields
    emotions_map = {}
    for e in entries:
        if e.ai_analysis and "emotion" in e.ai_analysis:
            emo = e.ai_analysis["emotion"]
            emotions_map[emo] = emotions_map.get(emo, 0) + 1
            
    dominant_emotions = sorted(emotions_map.items(), key=lambda x: x[1], reverse=True)[:3]
    emotions_summary = ", ".join(f"{k} ({v} times)" for k, v in dominant_emotions) if dominant_emotions else "None detected"

    summary = f"""User check-in history summary:
- Total check-ins logged: {total_logs}
- Mean mood index: {avg_mood:.1f}/5
- Top detected emotions: {emotions_summary}
- Recent entries timeline:
{recent_entries_str}
"""
    return summary
