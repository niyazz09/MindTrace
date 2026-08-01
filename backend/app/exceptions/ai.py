from fastapi import HTTPException, status

class AIException(HTTPException):
    """Base exception for AI provider operations."""
    def __init__(self, detail: str, status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR):
        super().__init__(status_code=status_code, detail=detail)

class AIServiceException(AIException):
    """Exception raised when the upstream AI model/service fails or rate limits."""
    def __init__(self, detail: str = "AI service temporarily unavailable"):
        super().__init__(
            detail=detail,
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE
        )
