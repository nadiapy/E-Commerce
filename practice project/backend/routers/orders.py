"""
Orders and Checkout API endpoints.
"""
from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import selectinload
from sqlmodel import Session, select

from backend.core.dependencies import get_current_active_user, require_admin
from backend.database import get_session
from backend.models import Cart, CartItem, Order, OrderItem, Product, User
from backend.schemas.order import (
    OrderCreate,
    OrderItemProduct,
    OrderItemResponse,
    OrderResponse,
    OrderStatusUpdate,
    OrderUserSummary,
)

router = APIRouter(prefix="/api/orders", tags=["Orders"])


def _serialize_order(order: Order) -> OrderResponse:
    items_resp: list[OrderItemResponse] = []
    for item in order.items:
        subtotal = (item.unit_price * item.quantity).quantize(Decimal("0.01"))
        items_resp.append(
            OrderItemResponse(
                id=item.id,
                product_id=item.product_id,
                quantity=item.quantity,
                unit_price=item.unit_price,
                selected_color=item.selected_color,
                subtotal=subtotal,
                product=(
                    OrderItemProduct.model_validate(item.product)
                    if item.product
                    else None
                ),
            )
        )

    return OrderResponse(
        id=order.id,
        user_id=order.user_id,
        total_amount=order.total_amount,
        status=order.status,
        shipping_address=order.shipping_address,
        created_at=order.created_at,
        items=items_resp,
        user=OrderUserSummary.model_validate(order.user) if order.user else None,
    )


def _load_order(session: Session, order_id: int) -> Optional[Order]:
    stmt = (
        select(Order)
        .options(
            selectinload(Order.items).selectinload(OrderItem.product),
            selectinload(Order.user),
        )
        .where(Order.id == order_id)
    )
    return session.exec(stmt).first()


@router.post(
    "/checkout",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED,
)
def checkout(
    payload: OrderCreate,
    current_user: User = Depends(get_current_active_user),
    session: Session = Depends(get_session),
):
    """Convert the authenticated user's cart into an order, deduct stock, and clear the cart."""
    cart = session.exec(select(Cart).where(Cart.user_id == current_user.id)).first()
    if not cart:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your cart is empty",
        )

    cart_items = session.exec(
        select(CartItem)
        .options(selectinload(CartItem.product))
        .where(CartItem.cart_id == cart.id)
    ).all()

    if not cart_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your cart is empty",
        )

    total_amount = Decimal("0.00")
    for ci in cart_items:
        product = ci.product
        if not product or not product.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product ID {ci.product_id} is no longer available",
            )
        if ci.quantity > product.stock_quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{product.name}' (available: {product.stock_quantity})",
            )
        total_amount += (product.price * ci.quantity).quantize(Decimal("0.01"))

    order = Order(
        user_id=current_user.id,
        total_amount=total_amount,
        status="pending",
        shipping_address=payload.shipping_address.strip(),
    )
    session.add(order)
    session.flush()  # populate order.id

    for ci in cart_items:
        product = ci.product
        order_item = OrderItem(
            order_id=order.id,
            product_id=product.id,
            quantity=ci.quantity,
            unit_price=product.price,
            selected_color=ci.selected_color,
        )
        session.add(order_item)

        # Deduct stock
        product.stock_quantity -= ci.quantity
        session.add(product)

        # Remove item from cart
        session.delete(ci)

    cart.updated_at = datetime.now(timezone.utc)
    session.add(cart)
    session.commit()

    loaded = _load_order(session, order.id)
    return _serialize_order(loaded)


@router.get("/my", response_model=List[OrderResponse])
def list_my_orders(
    current_user: User = Depends(get_current_active_user),
    session: Session = Depends(get_session),
):
    """List all orders belonging to the authenticated user."""
    stmt = (
        select(Order)
        .options(
            selectinload(Order.items).selectinload(OrderItem.product),
            selectinload(Order.user),
        )
        .where(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc(), Order.id.desc())
    )
    orders = session.exec(stmt).all()
    return [_serialize_order(o) for o in orders]


@router.get("", response_model=List[OrderResponse])
def list_all_orders(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    _admin: User = Depends(require_admin),
    session: Session = Depends(get_session),
):
    """List all customer orders with optional status filter (Admin only)."""
    stmt = (
        select(Order)
        .options(
            selectinload(Order.items).selectinload(OrderItem.product),
            selectinload(Order.user),
        )
        .order_by(Order.created_at.desc(), Order.id.desc())
    )
    if status_filter:
        stmt = stmt.where(Order.status == status_filter.strip().lower())

    orders = session.exec(stmt).all()
    return [_serialize_order(o) for o in orders]


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    current_user: User = Depends(get_current_active_user),
    session: Session = Depends(get_session),
):
    """Retrieve a single order (accessible by the order owner or an admin)."""
    order = _load_order(session, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )
    if order.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this order",
        )
    return _serialize_order(order)


@router.put("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    _admin: User = Depends(require_admin),
    session: Session = Depends(get_session),
):
    """Update an order's fulfillment status (Admin only)."""
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    order.status = payload.status
    session.add(order)
    session.commit()

    loaded = _load_order(session, order_id)
    return _serialize_order(loaded)
