# Crotech Bags & Sweaters

A starter full-stack e-commerce application built with HTML, CSS, JavaScript, FastAPI, SQLModel and PostgreSQL.

## Features

- Product catalogue with category and text search filters
- Featured product data and stock display
- Shopping cart in the browser
- Checkout that creates an order in the database
- Stock validation and stock reduction after a successful order
- Product create, update and delete API endpoints
- Swagger API documentation

## Run locally with SQLite (easiest for first run)

Requirements: Python 3.11+.

### Windows PowerShell

```powershell
cd path\to\crotech-bags-sweaters
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open:
- Storefront: http://127.0.0.1:8000
- API documentation: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/api/health

The SQLite database file `crotech.db` is created automatically. Sample categories and products are inserted on first startup.

## Run with PostgreSQL and Docker

Make sure Docker Desktop is running, then:

```powershell
docker compose up --build
```

This starts PostgreSQL on host port **5434** and the FastAPI app on port **8000**.

Open http://127.0.0.1:8000 and http://127.0.0.1:8000/docs.

Stop containers:

```powershell
docker compose down
```

Stop and delete the database volume (this permanently deletes the PostgreSQL data):

```powershell
docker compose down -v
```

## Main API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Check API |
| GET | `/api/categories` | List categories |
| GET | `/api/products` | List products |
| GET | `/api/products/{id}` | Get one product |
| POST | `/api/products` | Create product |
| PATCH | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders/{id}` | Get order and items |

### Product filters

- `/api/products?category_id=1`
- `/api/products?featured=true`
- `/api/products?in_stock=true`
- `/api/products?search=bag`

### Example: create a product

Send a POST request to `/api/products`:

```json
{
  "name": "Travel Duffle Bag",
  "description": "A roomy travel bag.",
  "price": 5500,
  "image_url": "https://example.com/duffle.jpg",
  "stock": 6,
  "category_id": 1,
  "is_featured": false
}
```

### Example: place an order

Send a POST request to `/api/orders`:

```json
{
  "customer_name": "Ayesha Khan",
  "email": "ayesha@example.com",
  "phone": "03001234567",
  "address": "House 10, Islamabad, Pakistan",
  "items": [
    {"product_id": 1, "quantity": 1}
  ]
}
```

## Important next steps before a real business launch

This is a learning project, not a production-ready store yet. Add customer authentication, admin authorization, payment gateway integration, proper database migrations, order transaction handling, rate limiting, secure secrets, shipping rules and privacy/return policies before accepting real customer orders. Replace sample product photos and descriptions with your own approved product content.
