"""
PostgreSQL database engine and session management using SQLModel.
"""
from typing import Generator
from sqlmodel import Session, create_engine
from backend.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    pool_pre_ping=True,
)


def get_session() -> Generator[Session, None, None]:
    """FastAPI dependency that yields a database session per request."""
    with Session(engine) as session:
        yield session
