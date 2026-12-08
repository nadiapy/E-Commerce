# 05 — Frontend Documentation

## Tech Stack
- **HTML5**, **Tailwind CSS** (CDN), **DaisyUI** (`cupcake` theme), and modular **Vanilla JavaScript** (Fetch API).
- Served directly by FastAPI from `frontend/` at `/`.

## Customer Storefront Pages (`frontend/`)
- `index.html` — Hero banner, 6 pet supply categories, and featured products.
- `products.html` — Full catalog with live search, category filter, and price/newest sorting.
- `product-detail.html` — Product gallery, variant/color selector, stock badge, and Add to Cart.
- `cart.html` — Database-backed cart with quantity controls, item removal, and order summary.
- `checkout.html` — Shipping address form and order placement.
- `orders.html` — Customer order history with live fulfillment status badges.
- `login.html` & `register.html` — Customer and Admin authentication.

## Admin Dashboard Pages (`frontend/admin/`)
- `dashboard.html` — KPI stats (total products, low stock, categories, orders, revenue) and recent orders.
- `products.html` — Product table with Add/Edit modal and Delete action.
- `categories.html` — Category table with Add/Edit modal and Delete action.
- `orders.html` — All customer orders with status filter and inline status dropdown.

## JavaScript Modules (`frontend/js/`)
- `api.js` — Fetch wrapper, JWT storage (`localStorage`), cart badge updater, shared navbar/footer, and toast notifications.
- `auth.js` — Login and registration form handlers.
- `products.js` — Home, catalog, and product detail rendering.
- `cart.js` — Cart rendering and quantity/remove/clear actions.
- `checkout.js` — Checkout submission and customer order history.
- `admin.js` — Admin role guard and full CRUD/order management UI.
