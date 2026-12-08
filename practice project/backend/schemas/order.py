"""
Pydantic schemas for Orders and Checkout operations.
"""
from datetime import datetime
from decimal import Decimal
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field

OrderStatus = Literal["pending", "processing", "shipped", "delivered", "cancelled"]


class OrderCreate(BaseModel):
    shipping_address: str = Field(..., min_length=5, max_length=500)


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderItemProduct(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    images: List[str]


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: Decimal
    selected_color: Optional[str] = None
    subtotal: Decimal
    product: Optional[OrderItemProduct] = None


class OrderUserSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str


class OrderResponse(BaseModel):
    id: int
    user_id: int
    total_amount: Decimal
    status: str
    shipping_address: str
    created_at: datetime
    items: List[OrderItemResponse]
    user: Optional[OrderUserSummary] = None
