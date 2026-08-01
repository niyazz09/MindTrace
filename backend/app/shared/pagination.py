from typing import Generic, TypeVar, List
from pydantic import BaseModel, Field

T = TypeVar('T')

class PaginationParams(BaseModel):
    """Standard pagination query validation parameters."""
    limit: int = Field(default=20, ge=1, le=100, description="Number of items to return")
    skip: int = Field(default=0, ge=0, description="Number of items to skip")

class PaginatedResponse(BaseModel, Generic[T]):
    """Standard paginated wrap container."""
    items: List[T]
    total: int
    limit: int
    skip: int
