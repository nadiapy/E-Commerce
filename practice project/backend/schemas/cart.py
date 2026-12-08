"""
Pydantic schemas for Shopping Cart operations.
"""
from decimal import Decimal
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class CartItemAdd(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)
    selected_color: Optional[str] = Field(default=None, max_length=50)


class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=1)


class CartItemProduct(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    price: Decimal
    images: List[str]
    stock_quantity: int
    is_active: bool


class CartItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    selected_color: Optional[str] = None
    subtotal: Decimal
    product: CartItemProduct


class CartResponse(BaseModel):
    id: int
    user_id: int
    items: List[CartItemResponse]
    total_items: int
    total_amount: Decimal
