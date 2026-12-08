"""
Export all SQLModel tables so Alembic can auto-discover them.
"""
from backend.models.user import User
from backend.models.category import Category
from backend.models.product import Product
from backend.models.cart import Cart, CartItem
from backend.models.order import Order, OrderItem

__all__ = [
    "User",
    "Category",
    "Product",
    "Cart",
    "CartItem",
    "Order",
    "OrderItem",
]
