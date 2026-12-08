from pydantic import BaseModel, Field, EmailStr, ConfigDict

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float = Field(gt=0)
    image_url: str
    stock: int = Field(ge=0)
    category_id: int
    is_featured: bool = False

class ProductRead(ProductCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int

class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)

class OrderCreate(BaseModel):
    customer_name: str
    email: EmailStr
    phone: str
    address: str
    items: list[OrderItemCreate]
