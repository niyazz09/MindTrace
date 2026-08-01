from fastapi import HTTPException, status

class JournalException(HTTPException):
    """Base exception for journal business rules validation issues."""
    def __init__(self, detail: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        super().__init__(status_code=status_code, detail=detail)

class DuplicateEntryException(JournalException):
    """Exception raised when an entry already exists for a given date for a user."""
    def __init__(self, detail: str = "A journal entry already exists for this date"):
        super().__init__(
            detail=detail,
            status_code=status.HTTP_409_CONFLICT
        )
