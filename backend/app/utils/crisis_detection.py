import re

CRISIS_KEYWORDS = [
    "suicide",
    "kill myself",
    "killmy self",
    "self-harm",
    "self harm",
    "end my life",
    "want to die",
    "wanna die",
    "hurt myself",
    "harm myself",
    "suicidal",
    "cutting myself",
    "ending my life",
    "can't go on",
    "don't want to live",
    "want to end it"
]

def scan_for_crisis(text: str) -> bool:
    """
    Checks if user prompt contains indicators of self-harm, suicide, or crisis.
    Uses regex boundaries and direct substring matching for safety.
    """
    if not text:
        return False
        
    normalized = text.lower().strip()
    for kw in CRISIS_KEYWORDS:
        escaped = re.escape(kw)
        regex = re.compile(rf"\b{escaped}\b", re.IGNORECASE)
        if regex.search(normalized) or kw in normalized:
            return True
            
    return False
