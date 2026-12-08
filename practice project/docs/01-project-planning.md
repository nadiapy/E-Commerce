# 01 — Project Planning

## 1. Project Overview
**PawNest** is an independent, full-stack e-commerce web application for a premium online **Pet Supplies Store**. It is built from scratch with its own PostgreSQL database, FastAPI backend, and Tailwind CSS + DaisyUI frontend.

## 2. Project Objectives
- Provide a clean, responsive online storefront for pet owners to browse and purchase pet supplies.
- Support real, secure authentication with separate **Customer** and **Admin** roles.
- Implement a persistent, database-backed shopping cart and checkout workflow.
- Provide an Admin Dashboard to manage categories, products, inventory, and customer orders.
- Maintain clear, beginner-friendly code and thorough documentation from start to deployment.

## 3. Store Domain
- **Product Lines:** Dog Food, Cat Food, Collars & Accessories, Pet Toys, Cat Essentials, Grooming, Bird & Fish Supplies.
- **Categories:**
  1. Dog Products
  2. Cat Products
  3. Bird Products
  4. Fish Products
  5. Grooming Products
  6. Accessories & Toys
- **Product Information:** Name, description, price, images, category, colors, and stock quantity.

## 4. Functional Requirements
- **Authentication:** Customer registration, customer/admin login, password hashing, JWT access tokens, role-based access control.
- **Catalog:** Browse products, filter by category, search by keyword, view full product details.
- **Shopping Cart:** Add items, update quantities, remove items, view cart totals, persist cart in PostgreSQL.
- **Orders & Checkout:** Place orders from cart, validate and deduct stock, view order history.
- **Admin Management:** Create/update/delete categories and products, view all orders, update order status.

## 5. Non-Functional Requirements
- **Security:** Passwords hashed with bcrypt; sensitive endpoints protected with JWT + role checks; secrets stored in `.env`.
- **Maintainability:** Modular folder structure, SQLModel ORM, Alembic migrations for all schema changes.
- **Usability:** Clean, mobile-friendly UI using Tailwind CSS and DaisyUI.
- **Reliability:** Stock checks during checkout to prevent overselling.

## 6. Technology Stack & Rationale
- **FastAPI:** High-performance Python web framework with automatic Swagger UI (`/docs`).
- **SQLModel:** Unified database models (SQLAlchemy) and request/response validation (Pydantic).
- **PostgreSQL:** Production-grade relational database ideal for structured e-commerce data.
- **Alembic:** Version-controlled database schema migrations.
- **Passlib (bcrypt) + JWT:** Secure password storage and stateless token-based authentication.
- **HTML5 + Tailwind CSS + DaisyUI + Vanilla JS:** Simple, fast frontend with no complex build tooling required.
