from datetime import datetime
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class ChatMessageSchema(BaseModel):
    """Represent an individual chat message log."""
    role: str = Field(..., description="Role of the sender ('user' or 'model')")
    content: str = Field(..., description="Message textual content")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    crisis_flagged: bool = Field(default=False)

class ChatSessionResponse(BaseModel):
    """Complete session metadata payload including message history."""
    id: str = Field(..., description="String representation of MongoDB ObjectId")
    user_id: str = Field(..., description="Owner user identifier")
    created_at: datetime
    last_active: datetime
    messages: List[ChatMessageSchema] = Field(default_factory=list)
    context_snapshot: Optional[Dict[str, Any]] = None

class ChatMessageRequest(BaseModel):
    """Parameters required to send a chat message."""
    session_id: str = Field(..., description="Active session ID mapping")
    message: str = Field(..., min_length=1, max_length=2000, description="Message text from user")
    ai_style: Optional[str] = Field(None, description="AI companion dialog style")
    ai_length: Optional[str] = Field(None, description="AI companion response length")
    ai_tone: Optional[str] = Field(None, description="AI companion reflection tone")

