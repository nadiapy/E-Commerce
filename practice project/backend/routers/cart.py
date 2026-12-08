"""
Shopping Cart API endpoints (database-backed per authenticated user).
"""
from datetime import datetime, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import selectinload
from sqlmodel import Session, select

from backend.core.dependencies import get_current_active_user
from backend.database import get_session
from backend.models import Cart, CartItem, Product, User
from backend.schemas.cart import (
    CartItemAdd,
    CartItemProduct,
    CartItemResponse,
    CartItemUpdate,
    CartResponse,
)

router = APIRouter(prefix="/api/cart", tags=["Shopping Cart"])


def _get_or_create_cart(session: Session, user_id: int) -> Cart:
    cart = session.exec(select(Cart).where(Cart.user_id == user_id)).first()
    if not cart:
        cart = Cart(user_id=user_id)
        session.add(cart)
        session.commit()
        session.refresh(cart)
    return cart


def _build_cart_response(session: Session, cart: Cart) -> CartResponse:
    items = session.exec(
        select(CartItem)
        .options(selectinload(CartItem.product))
        .where(CartItem.cart_id == cart.id)
        .order_by(CartItem.id)
    ).all()

    response_items: list[CartItemResponse] = []
    total_items = 0
    total_amount = Decimal("0.00")

    for item in items:
        if not item.product:
            continue
        subtotal = (item.product.price * item.quantity).quantize(Decimal("0.01"))
        total_items += item.quantity
        total_amount += subtotal
        response_items.append(
            CartItemResponse(
                id=item.id,
                product_id=item.product_id,
                quantity=item.quantity,
                selected_color=item.selected_color,
                subtotal=subtotal,
                product=CartItemProduct.model_validate(item.product),
            )
        )

    return CartResponse(
        id=cart.id,
        user_id=cart.user_id,
        items=response_items,
        total_items=total_items,
        total_amount=total_amount,
    )


@router.get("", response_model=CartResponse)
def get_cart(
    current_user: User = Depends(get_current_active_user),
    session: Session = Depends(get_session),
):
    """Retrieve the authenticated user's shopping cart."""
    cart = _get_or_create_cart(session, current_user.id)
    return _build_cart_response(session, cart)


@router.post("/items", response_model=CartResponse, status_code=status.HTTP_201_CREATED)
def add_to_cart(
    payload: CartItemAdd,
    current_user: User = Depends(get_current_active_user),
    session: Session = Depends(get_session),
):
    """Add a product to the cart or increment its quantity if already present."""
    product = session.get(Product, payload.product_id)
    if not product or not product.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found or unavailable",
        )

    cart = _get_or_create_cart(session, current_user.id)
    color = payload.selected_color.strip() if payload.selected_color else None

    existing_item = session.exec(
        select(CartItem).where(
            CartItem.cart_id == cart.id,
            CartItem.product_id == product.id,
            CartItem.selected_color == color,
        )
    ).first()

    new_qty = payload.quantity + (existing_item.quantity if existing_item else 0)
    if new_qty > product.stock_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {product.stock_quantity} unit(s) available in stock",
        )

    if existing_item:
        existing_item.quantity = new_qty
        session.add(existing_item)
    else:
        item = CartItem(
            cart_id=cart.id,
            product_id=product.id,
            quantity=payload.quantity,
            selected_color=color,
        )
        session.add(item)

    cart.updated_at = datetime.now(timezone.utc)
    session.add(cart)
    session.commit()
    return _build_cart_response(session, cart)


@router.put("/items/{item_id}", response_model=CartResponse)
def update_cart_item(
    item_id: int,
    payload: CartItemUpdate,
    current_user: User = Depends(get_current_active_user),
    session: Session = Depends(get_session),
):
    """Update the quantity of a specific cart item."""
    cart = _get_or_create_cart(session, current_user.id)
    item = session.exec(
        select(CartItem).where(
            CartItem.id == item_id,
            CartItem.cart_id == cart.id,
        )
    ).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found",
        )

    product = session.get(Product, item.product_id)
    if not product or payload.quantity > product.stock_quantity:
        available = product.stock_quantity if product else 0
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {available} unit(s) available in stock",
        )

    item.quantity = payload.quantity
    cart.updated_at = datetime.now(timezone.utc)
    session.add(item)
    session.add(cart)
    session.commit()
    return _build_cart_response(session, cart)


@router.delete("/items/{item_id}", response_model=CartResponse)
def remove_cart_item(
    item_id: int,
    current_user: User = Depends(get_current_active_user),
    session: Session = Depends(get_session),
):
    """Remove a single item from the cart."""
    cart = _get_or_create_cart(session, current_user.id)
    item = session.exec(
        select(CartItem).where(
            CartItem.id == item_id,
            CartItem.cart_id == cart.id,
        )
    ).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found",
        )

    session.delete(item)
    cart.updated_at = datetime.now(timezone.utc)
    session.add(cart)
    session.commit()
    return _build_cart_response(session, cart)


@router.delete("", response_model=CartResponse)
def clear_cart(
    current_user: User = Depends(get_current_active_user),
    session: Session = Depends(get_session),
):
    """Remove all items from the authenticated user's cart."""
    cart = _get_or_create_cart(session, current_user.id)
    items = session.exec(select(CartItem).where(CartItem.cart_id == cart.id)).all()
    for item in items:
        session.delete(item)
    cart.updated_at = datetime.now(timezone.utc)
    session.add(cart)
    session.commit()
    return _build_cart_response(session, cart)
