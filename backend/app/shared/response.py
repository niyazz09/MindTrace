from typing import Generic, TypeVar, Optional, Dict, Any
from pydantic import BaseModel

T = TypeVar('T')

class ResponseSchema(BaseModel, Generic[T]):
    """Standardized top-level API envelope."""
    success: bool = True
    message: Optional[str] = None
    data: Optional[T] = None

class APIResponse:
    """Helper class to build consistent response dicts."""
    @staticmethod
    def success(data: Any = None, message: str = "Request processed successfully.") -> Dict[str, Any]:
        return {"success": True, "message": message, "data": data}

    @staticmethod
    def error(message: str = "An error occurred.", data: Any = None) -> Dict[str, Any]:
        return {"success": False, "message": message, "data": data}
