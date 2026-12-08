# 04 — Backend Documentation

## Overview
The PawNest backend is built with **FastAPI**, **SQLModel**, **PostgreSQL**, and **Alembic**, serving both the REST API (`/api/*`) and the static frontend (`/`).

## Key Modules
- `backend/main.py` — FastAPI app, CORS middleware, `/api/health`, router registration, and static frontend mount.
- `backend/config.py` — Loads environment variables from `.env` (`DATABASE_URL`, `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`).
- `backend/database.py` — SQLModel engine and `get_session()` dependency.
- `backend/core/security.py` — `bcrypt` password hashing/verification and JWT creation/decoding.
- `backend/core/dependencies.py` — `get_current_user`, `get_current_active_user`, and `require_admin`.

## API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a customer account, create an empty cart, return JWT.
- `POST /api/auth/login` — Authenticate by email/password and return JWT.
- `GET /api/auth/me` — Return the authenticated user's profile.
- `GET /api/auth/admin-check` — Verify admin role access.

### Categories (`/api/categories`)
- `GET /api/categories` — List all categories (public).
- `GET /api/categories/{id}` — Get a single category (public).
- `POST /api/categories` — Create a category (admin only).
- `PUT /api/categories/{id}` — Update a category (admin only).
- `DELETE /api/categories/{id}` — Delete a category with no products (admin only).

### Products (`/api/products`)
- `GET /api/products` — List products with `category_id`, `category_slug`, `search`, `min_price`, `max_price`, `include_inactive`, `sort`, `skip`, `limit` (public).
- `GET /api/products/{id}` — Get product details (public).
- `POST /api/products` — Create a product (admin only).
- `PUT /api/products/{id}` — Update a product (admin only).
- `DELETE /api/products/{id}` — Delete a product (admin only).

### Shopping Cart (`/api/cart`)
- `GET /api/cart` — Retrieve the authenticated user's cart.
- `POST /api/cart/items` — Add a product (or increment quantity) with stock validation.
- `PUT /api/cart/items/{item_id}` — Update item quantity.
- `DELETE /api/cart/items/{item_id}` — Remove an item.
- `DELETE /api/cart` — Clear the cart.

### Orders (`/api/orders`)
- `POST /api/orders/checkout` — Create an order from the user's cart, deduct stock, and clear the cart.
- `GET /api/orders/my` — List the authenticated user's orders.
- `GET /api/orders` — List all orders with optional `status` filter (admin only).
- `GET /api/orders/{id}` — Get order details (owner or admin).
- `PUT /api/orders/{id}/status` — Update fulfillment status (admin only).
