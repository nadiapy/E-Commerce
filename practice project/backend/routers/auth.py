"""
Authentication & Authorization API endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from backend.core.dependencies import get_current_active_user, require_admin
from backend.core.security import create_access_token, hash_password, verify_password
from backend.database import get_session
from backend.models import Cart, User
from backend.schemas.auth import TokenResponse, UserLogin, UserRegister, UserResponse

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(payload: UserRegister, session: Session = Depends(get_session)):
    """Register a new customer account, create an empty cart, and return a JWT."""
    normalized_email = payload.email.strip().lower()
    existing = session.exec(
        select(User).where(User.email == normalized_email)
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists",
        )

    user = User(
        full_name=payload.full_name.strip(),
        email=normalized_email,
        hashed_password=hash_password(payload.password),
        role="customer",
        is_active=True,
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    # Create an empty shopping cart for the newly registered user
    cart = Cart(user_id=user.id)
    session.add(cart)
    session.commit()

    access_token = create_access_token(data={"sub": str(user.id), "role": user.role})
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user),
    )


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, session: Session = Depends(get_session)):
    """Authenticate a user by email and password and return a JWT."""
    normalized_email = payload.email.strip().lower()
    user = session.exec(
        select(User).where(User.email == normalized_email)
    ).first()

    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated",
        )

    access_token = create_access_token(data={"sub": str(user.id), "role": user.role})
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user),
    )


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_active_user)):
    """Return the currently authenticated user's profile."""
    return UserResponse.model_validate(current_user)


@router.get("/admin-check")
def admin_check(admin_user: User = Depends(require_admin)):
    """Verify that the current user has admin privileges."""
    return {
        "status": "ok",
        "message": f"Welcome, {admin_user.full_name}!",
        "role": admin_user.role,
    }
