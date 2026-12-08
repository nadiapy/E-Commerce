"""
Product model for PawNest pet supplies catalog.
"""
from datetime import datetime, timezone
from decimal import Decimal
from typing import TYPE_CHECKING, List, Optional
from sqlalchemy import Column, JSON, Numeric
from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from backend.models.category import Category


class Product(SQLModel, table=True):
    __tablename__ = "products"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=180, index=True)
    description: str = Field(max_length=2000)
    price: Decimal = Field(sa_column=Column(Numeric(10, 2), nullable=False))
    images: List[str] = Field(default_factory=list, sa_column=Column(JSON, nullable=False))
    colors: List[str] = Field(default_factory=list, sa_column=Column(JSON, nullable=False))
    stock_quantity: int = Field(default=0, ge=0)
    is_active: bool = Field(default=True)
    category_id: int = Field(foreign_key="categories.id", index=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    # Relationships
    category: Optional["Category"] = Relationship(back_populates="products")
