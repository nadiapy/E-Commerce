from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlmodel import Session, select
from pathlib import Path

from app.database import create_db_and_tables, get_session
from app.models import Category, Product, Order, OrderItem
from app.schemas import ProductCreate, ProductRead, OrderCreate
from app.seed import seed_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    seed_database()
    yield

app = FastAPI(title="Crotech Bags & Sweaters API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# @app.get("/api/health")
# def health():
#     return {"status": "ok", "application": "Crotech Bags & Sweaters"}

@app.get("/api/categories")
def get_categories(session: Session = Depends(get_session)):
    return session.exec(select(Category)).all()

@app.get("/api/products", response_model=list[ProductRead])
def get_products(
    category_id: int | None = None,
    featured: bool | None = None,
    in_stock: bool = True,
    search: str | None = Query(default=None, min_length=1),
    session: Session = Depends(get_session),
):
    statement = select(Product)
    if category_id is not None:
        statement = statement.where(Product.category_id == category_id)
    if featured is not None:
        statement = statement.where(Product.is_featured == featured)
    if in_stock:
        statement = statement.where(Product.stock > 0)
    if search:
        statement = statement.where(Product.name.contains(search))
    return session.exec(statement.order_by(Product.id)).all()

@app.get("/api/products/{product_id}", response_model=ProductRead)
def get_product(product_id: int, session: Session = Depends(get_session)):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@app.post("/api/products", response_model=ProductRead, status_code=201)
def create_product(data: ProductCreate, session: Session = Depends(get_session)):
    if not session.get(Category, data.category_id):
        raise HTTPException(status_code=400, detail="Category does not exist")
    product = Product(**data.model_dump())
    session.add(product)
    session.commit()
    session.refresh(product)
    return product

@app.patch("/api/products/{product_id}", response_model=ProductRead)
def update_product(product_id: int, data: ProductCreate, session: Session = Depends(get_session)):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if not session.get(Category, data.category_id):
        raise HTTPException(status_code=400, detail="Category does not exist")
    for key, value in data.model_dump().items():
        setattr(product, key, value)
    session.add(product)
    session.commit()
    session.refresh(product)
    return product

@app.delete("/api/products/{product_id}", status_code=204)
def delete_product(product_id: int, session: Session = Depends(get_session)):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    session.delete(product)
    session.commit()

@app.post("/api/orders", status_code=201)
def create_order(data: OrderCreate, session: Session = Depends(get_session)):
    if not data.items:
        raise HTTPException(status_code=400, detail="Your cart is empty")
    order_lines = []
    total = 0.0
    for item in data.items:
        product = session.get(Product, item.product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        if product.stock < item.quantity:
            raise HTTPException(status_code=400, detail=f"Not enough stock for {product.name}")
        line_total = product.price * item.quantity
        total += line_total
        order_lines.append((product, item.quantity))
    order = Order(
        customer_name=data.customer_name, email=str(data.email), phone=data.phone,
        address=data.address, total=round(total, 2)
    )
    session.add(order)
    session.commit()
    session.refresh(order)
    for product, quantity in order_lines:
        product.stock -= quantity
        session.add(product)
        session.add(OrderItem(
            order_id=order.id, product_id=product.id, product_name=product.name,
            quantity=quantity, unit_price=product.price
        ))
    session.commit()
    return {"message": "Order placed successfully", "order_id": order.id, "total": order.total, "status": order.status}

@app.get("/api/orders/{order_id}")
def get_order(order_id: int, session: Session = Depends(get_session)):
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    items = session.exec(select(OrderItem).where(OrderItem.order_id == order_id)).all()
    return {"order": order, "items": items}

frontend_dir = Path(__file__).resolve().parent.parent / "frontend"

@app.get("/product/{slug}", include_in_schema=False)
def serve_product_detail(slug: str):
    return FileResponse(frontend_dir / "product.html")

app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")
