from fastapi import HTTPException, status

class AuthException(HTTPException):
    """Base exception for authentication and authorization errors."""
    def __init__(self, detail: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        super().__init__(status_code=status_code, detail=detail)

class CredentialsException(AuthException):
    """Exception raised when token verification fails."""
    def __init__(self, detail: str = "Could not validate credentials"):
        super().__init__(
            detail=detail,
            status_code=status.HTTP_401_UNAUTHORIZED
        )
