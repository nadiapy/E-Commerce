# 03 — Database Design

> Status: Planned (Implementation in Phase 2)

## Database Overview
- **Database Engine:** PostgreSQL
- **Database Name:** `pawnest_db` (completely independent from any other project)
- **ORM:** SQLModel
- **Migrations:** Alembic

## Tables & Relationships
1. **`users`** — Customers and admins (`id` PK, `email` unique, `hashed_password`, `role`).
2. **`categories`** — Pet supply categories (`id` PK, `name` unique, `slug` unique).
3. **`products`** — Pet supply items (`id` PK, `category_id` FK → `categories.id`, `price`, `images` JSON, `colors` JSON, `stock_quantity`).
4. **`carts`** — One persistent cart per user (`id` PK, `user_id` FK & unique → `users.id`).
5. **`cart_items`** — Items inside a cart (`id` PK, `cart_id` FK → `carts.id`, `product_id` FK → `products.id`, `quantity`, `selected_color`).
6. **`orders`** — Customer orders (`id` PK, `user_id` FK → `users.id`, `total_amount`, `status`, `shipping_address`).
7. **`order_items`** — Purchased product snapshots (`id` PK, `order_id` FK → `orders.id`, `product_id` FK → `products.id`, `quantity`, `unit_price`, `selected_color`).

## Entity Relationship Diagram (ERD)
```mermaid
erDiagram
    USERS ||--o| CARTS : "has one"
    USERS ||--o{ ORDERS : "places"
    CATEGORIES ||--o{ PRODUCTS : "contains"
    CARTS ||--o{ CART_ITEMS : "holds"
    PRODUCTS ||--o{ CART_ITEMS : "added to"
    ORDERS ||--o{ ORDER_ITEMS : "includes"
    PRODUCTS ||--o{ ORDER_ITEMS : "ordered in"
```

*(Detailed column types, Alembic migration workflow, and seed script documentation will be added in Phase 2.)*
