"""
Products CRUD API endpoints.
Public catalog browsing with filtering/search/sorting; Admin-only create, update, delete.
"""
from decimal import Decimal
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import selectinload
from sqlmodel import Session, select

from backend.core.dependencies import require_admin
from backend.database import get_session
from backend.models import Category, Product, User
from backend.schemas.product import ProductCreate, ProductResponse, ProductUpdate

router = APIRouter(prefix="/api/products", tags=["Products"])


@router.get("", response_model=List[ProductResponse])
def list_products(
    category_id: Optional[int] = Query(default=None),
    category_slug: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None, max_length=120),
    min_price: Optional[Decimal] = Query(default=None, ge=0),
    max_price: Optional[Decimal] = Query(default=None, ge=0),
    include_inactive: bool = Query(default=False),
    sort: str = Query(default="newest", pattern="^(newest|price_asc|price_desc)$"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    session: Session = Depends(get_session),
):
    """List products with optional category, search, price range, and sorting filters."""
    stmt = select(Product).options(selectinload(Product.category))

    if not include_inactive:
        stmt = stmt.where(Product.is_active == True)  # noqa: E712

    if category_id is not None:
        stmt = stmt.where(Product.category_id == category_id)

    if category_slug:
        cat = session.exec(
            select(Category).where(Category.slug == category_slug.strip().lower())
        ).first()
        if not cat:
            return []
        stmt = stmt.where(Product.category_id == cat.id)

    if search and search.strip():
        term = f"%{search.strip()}%"
        stmt = stmt.where(
            Product.name.ilike(term) | Product.description.ilike(term)
        )

    if min_price is not None:
        stmt = stmt.where(Product.price >= min_price)

    if max_price is not None:
        stmt = stmt.where(Product.price <= max_price)

    if sort == "price_asc":
        stmt = stmt.order_by(Product.price.asc())
    elif sort == "price_desc":
        stmt = stmt.order_by(Product.price.desc())
    else:
        stmt = stmt.order_by(Product.created_at.desc(), Product.id.desc())

    stmt = stmt.offset(skip).limit(limit)
    products = session.exec(stmt).all()
    return products


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, session: Session = Depends(get_session)):
    """Retrieve a single product by ID."""
    stmt = (
        select(Product)
        .options(selectinload(Product.category))
        .where(Product.id == product_id)
    )
    product = session.exec(stmt).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )
    return product


@router.post(
    "",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_product(
    payload: ProductCreate,
    session: Session = Depends(get_session),
    _admin: User = Depends(require_admin),
):
    """Create a new product (Admin only)."""
    category = session.get(Category, payload.category_id)
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    product = Product(
        name=payload.name.strip(),
        description=payload.description.strip(),
        price=payload.price,
        images=payload.images,
        colors=payload.colors,
        stock_quantity=payload.stock_quantity,
        is_active=payload.is_active,
        category_id=payload.category_id,
    )
    session.add(product)
    session.commit()
    session.refresh(product)

    # Reload with category relationship populated
    stmt = (
        select(Product)
        .options(selectinload(Product.category))
        .where(Product.id == product.id)
    )
    return session.exec(stmt).first()


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    session: Session = Depends(get_session),
    _admin: User = Depends(require_admin),
):
    """Update an existing product (Admin only)."""
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )

    update_data = payload.model_dump(exclude_unset=True)
    if "category_id" in update_data and update_data["category_id"] is not None:
        if not session.get(Category, update_data["category_id"]):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found",
            )

    for key, value in update_data.items():
        if key in ("name", "description") and isinstance(value, str):
            value = value.strip()
        setattr(product, key, value)

    session.add(product)
    session.commit()
    session.refresh(product)

    stmt = (
        select(Product)
        .options(selectinload(Product.category))
        .where(Product.id == product.id)
    )
    return session.exec(stmt).first()


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    session: Session = Depends(get_session),
    _admin: User = Depends(require_admin),
):
    """Delete a product (Admin only)."""
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )

    session.delete(product)
    session.commit()
    return None
