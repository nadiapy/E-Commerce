"""
FastAPI application entry point for PawNest.
"""
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.config import settings
from backend.routers.auth import router as auth_router
from backend.routers.cart import router as cart_router
from backend.routers.categories import router as categories_router
from backend.routers.orders import router as orders_router
from backend.routers.products import router as products_router

app = FastAPI(
    title=settings.APP_NAME,
    description="PawNest Pet Supplies E-Commerce API",
    version="1.0.0",
)

# CORS middleware for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(categories_router)
app.include_router(products_router)
app.include_router(cart_router)
app.include_router(orders_router)


@app.get("/api/health", tags=["Health"])
def health_check():
    """Simple health check endpoint."""
    return {"status": "ok", "app": settings.APP_NAME}


# Serve frontend static files at root (must be mounted after /api routes)
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
