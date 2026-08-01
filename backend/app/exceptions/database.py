from fastapi import HTTPException, status

class DatabaseException(HTTPException):
    """Base exception for database querying and connectivity issues."""
    def __init__(self, detail: str, status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR):
        super().__init__(status_code=status_code, detail=detail)

class ResourceNotFoundException(DatabaseException):
    """Exception raised when a requested resource does not exist in the database."""
    def __init__(self, detail: str = "Resource not found"):
        super().__init__(
            detail=detail,
            status_code=status.HTTP_404_NOT_FOUND
        )
