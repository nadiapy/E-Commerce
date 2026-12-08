# 02 — Project Structure

This document explains every folder and key file in **PawNest**.

## Root Directory (`pawnest/`)
- `.env` — Local environment variables (database URL, JWT secret). Ignored by Git.
- `.env.example` — Safe template showing required environment variables.
- `.gitignore` — Tells Git to ignore `venv/`, `.env`, `__pycache__/`, etc.
- `requirements.txt` — Python package dependencies for the backend.
- `README.md` — High-level project overview and links to documentation.
- `alembic.ini` & `alembic/` — Alembic configuration and database migration scripts.

## Backend (`backend/`)
- `main.py` — FastAPI application entry point, CORS setup, and router registration.
- `config.py` — Reads settings from `.env`.
- `database.py` — Creates the PostgreSQL engine and provides database sessions to routes.
- `models/` — SQLModel classes defining PostgreSQL tables (`user.py`, `category.py`, `product.py`, `cart.py`, `order.py`).
- `schemas/` — Pydantic schemas for validating API request payloads and shaping responses.
- `core/` — Security utilities (`security.py` for bcrypt + JWT) and route dependencies (`dependencies.py`).
- `routers/` — Modular API endpoints (`auth.py`, `categories.py`, `products.py`, `cart.py`, `orders.py`).
- `seed.py` — Populates the database with sample categories, pet supplies products, and an initial admin user.

## Frontend (`frontend/`)
- Customer pages: `index.html`, `products.html`, `product-detail.html`, `cart.html`, `checkout.html`, `login.html`, `register.html`, `orders.html`.
- Admin pages (`frontend/admin/`): `dashboard.html`, `products.html`, `categories.html`, `orders.html`.
- `css/styles.css` — Custom styles complementing Tailwind CSS and DaisyUI.
- `js/` — Modular JavaScript files (`api.js`, `auth.js`, `products.js`, `cart.js`, `checkout.js`, `admin.js`) using the Fetch API.

## Documentation (`docs/`)
- `01-project-planning.md` through `07-deployment-guide.md` and `progress.md`.
