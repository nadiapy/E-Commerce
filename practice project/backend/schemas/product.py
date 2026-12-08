"""
Pydantic schemas for Product CRUD operations.
"""
from datetime import datetime
from decimal import Decimal
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field

from backend.schemas.category import CategoryResponse


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=180)
    description: str = Field(..., min_length=2, max_length=2000)
    price: Decimal = Field(..., gt=0)
    images: List[str] = Field(default_factory=list)
    colors: List[str] = Field(default_factory=list)
    stock_quantity: int = Field(default=0, ge=0)
    is_active: bool = True
    category_id: int


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=180)
    description: Optional[str] = Field(default=None, min_length=2, max_length=2000)
    price: Optional[Decimal] = Field(default=None, gt=0)
    images: Optional[List[str]] = None
    colors: Optional[List[str]] = None
    stock_quantity: Optional[int] = Field(default=None, ge=0)
    is_active: Optional[bool] = None
    category_id: Optional[int] = None


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str
    price: Decimal
    images: List[str]
    colors: List[str]
    stock_quantity: int
    is_active: bool
    category_id: int
    created_at: datetime
    category: Optional[CategoryResponse] = None
