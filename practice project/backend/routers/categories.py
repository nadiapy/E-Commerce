"""
Categories CRUD API endpoints.
Public read access; Admin-only create, update, and delete.
"""
import re
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from backend.core.dependencies import require_admin
from backend.database import get_session
from backend.models import Category, Product, User
from backend.schemas.category import CategoryCreate, CategoryResponse, CategoryUpdate

router = APIRouter(prefix="/api/categories", tags=["Categories"])


def _slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.strip().lower()).strip("-")
    return slug or "category"


@router.get("", response_model=List[CategoryResponse])
def list_categories(session: Session = Depends(get_session)):
    """List all pet supply categories ordered by name."""
    categories = session.exec(select(Category).order_by(Category.name)).all()
    return categories


@router.get("/{category_id}", response_model=CategoryResponse)
def get_category(category_id: int, session: Session = Depends(get_session)):
    """Retrieve a single category by ID."""
    category = session.get(Category, category_id)
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )
    return category


@router.post(
    "",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_category(
    payload: CategoryCreate,
    session: Session = Depends(get_session),
    _admin: User = Depends(require_admin),
):
    """Create a new category (Admin only)."""
    name = payload.name.strip()
    slug = _slugify(payload.slug) if payload.slug else _slugify(name)

    existing = session.exec(
        select(Category).where((Category.name == name) | (Category.slug == slug))
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A category with this name or slug already exists",
        )

    category = Category(
        name=name,
        slug=slug,
        description=payload.description.strip() if payload.description else None,
    )
    session.add(category)
    session.commit()
    session.refresh(category)
    return category


@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    payload: CategoryUpdate,
    session: Session = Depends(get_session),
    _admin: User = Depends(require_admin),
):
    """Update an existing category (Admin only)."""
    category = session.get(Category, category_id)
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    update_data = payload.model_dump(exclude_unset=True)
    if "name" in update_data and update_data["name"] is not None:
        new_name = update_data["name"].strip()
        dup = session.exec(
            select(Category).where(
                Category.name == new_name, Category.id != category_id
            )
        ).first()
        if dup:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Another category with this name already exists",
            )
        category.name = new_name

    if "slug" in update_data and update_data["slug"] is not None:
        new_slug = _slugify(update_data["slug"])
        dup = session.exec(
            select(Category).where(
                Category.slug == new_slug, Category.id != category_id
            )
        ).first()
        if dup:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Another category with this slug already exists",
            )
        category.slug = new_slug

    if "description" in update_data:
        desc = update_data["description"]
        category.description = desc.strip() if isinstance(desc, str) else None

    session.add(category)
    session.commit()
    session.refresh(category)
    return category


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: int,
    session: Session = Depends(get_session),
    _admin: User = Depends(require_admin),
):
    """Delete a category if it has no associated products (Admin only)."""
    category = session.get(Category, category_id)
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    has_products = session.exec(
        select(Product.id).where(Product.category_id == category_id)
    ).first()
    if has_products is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete category that still has products",
        )

    session.delete(category)
    session.commit()
    return None
