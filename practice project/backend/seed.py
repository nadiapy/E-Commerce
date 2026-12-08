"""
Seed script to populate PawNest with realistic pet supplies categories,
products, a default admin account, and a sample customer account.

Run from the project root:
    python -m backend.seed
"""
from decimal import Decimal
from passlib.context import CryptContext
from sqlmodel import Session, select

from backend.database import engine
from backend.models import Cart, Category, Product, User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


CATEGORIES_DATA = [
    {
        "name": "Dog Products",
        "slug": "dog-products",
        "description": "Nutritious dog food, treats, beds, and daily essentials for dogs of all sizes.",
    },
    {
        "name": "Cat Products",
        "slug": "cat-products",
        "description": "Premium cat food, litter essentials, scratching posts, and cozy beds.",
    },
    {
        "name": "Bird Products",
        "slug": "bird-products",
        "description": "Balanced seed blends, perches, cages, and enrichment for pet birds.",
    },
    {
        "name": "Fish Products",
        "slug": "fish-products",
        "description": "Aquarium food, water conditioners, filters, and tank decor.",
    },
    {
        "name": "Grooming Products",
        "slug": "grooming-products",
        "description": "Gentle shampoos, deshedding brushes, nail clippers, and hygiene kits.",
    },
    {
        "name": "Accessories & Toys",
        "slug": "accessories-and-toys",
        "description": "Durable collars, leashes, interactive toys, and travel accessories.",
    },
]

PRODUCTS_DATA = [
    {
        "name": "PawNest Prime Salmon & Sweet Potato Dog Food (5kg)",
        "description": "Grain-free dry dog food crafted with wild-caught salmon, sweet potatoes, and omega-3 fatty acids for a shiny coat and healthy digestion.",
        "price": Decimal("44.99"),
        "images": ["https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=800"],
        "colors": ["Standard"],
        "stock_quantity": 35,
        "category_slug": "dog-products",
    },
    {
        "name": "Orthopedic Memory Foam Dog Bed",
        "description": "Plush, washable memory foam dog bed designed to support joints and provide restful sleep for medium and large dogs.",
        "price": Decimal("59.50"),
        "images": ["https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?w=800&auto=format&fit=crop&q=80"],
        "colors": ["Charcoal", "Sand", "Navy"],
        "stock_quantity": 18,
        "category_slug": "dog-products",
    },
    {
        "name": "PawNest Indoor Cat Chicken & Brown Rice Formula (3kg)",
        "description": "Balanced high-protein cat food formulated to reduce hairballs and support lean muscle for indoor cats.",
        "price": Decimal("29.99"),
        "images": ["https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=800&auto=format&fit=crop&q=80"],
        "colors": ["Standard"],
        "stock_quantity": 42,
        "category_slug": "cat-products",
    },
    {
        "name": "Multi-Level Sisal Cat Tree & Condo",
        "description": "Sturdy 3-tier cat tower with natural sisal scratching posts, cozy hideaway condo, and dangling pom-pom toy.",
        "price": Decimal("74.00"),
        "images": ["https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=800"],
        "colors": ["Cream", "Light Gray"],
        "stock_quantity": 12,
        "category_slug": "cat-products",
    },
    {
        "name": "Tropical Parakeet & Cockatiel Seed Blend (1.5kg)",
        "description": "Vitamin-enriched blend of millet, sunflower seeds, and dried tropical fruits for vibrant plumage and daily energy.",
        "price": Decimal("16.50"),
        "images": ["https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=800"],
        "colors": ["Natural"],
        "stock_quantity": 28,
        "category_slug": "bird-products",
    },
    {
        "name": "Natural Hardwood Bird Perch & Swing Set",
        "description": "Safe, non-toxic natural wood perch and swing set that promotes healthy foot exercise for small to medium birds.",
        "price": Decimal("19.99"),
        "images": ["https://images.unsplash.com/photo-1444464666168-49d633b86797?w=800"],
        "colors": ["Natural Wood"],
        "stock_quantity": 22,
        "category_slug": "bird-products",
    },
    {
        "name": "AquaGlow Color-Enhancing Tropical Fish Flakes (200g)",
        "description": "Clean-water formula fish flakes packed with spirulina and essential vitamins to bring out natural colors.",
        "price": Decimal("12.99"),
        "images": ["https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=800"],
        "colors": ["Standard"],
        "stock_quantity": 50,
        "category_slug": "fish-products",
    },
    {
        "name": "WhisperFlow Aquarium Sponge Filter",
        "description": "Ultra-quiet biological and mechanical filtration ideal for freshwater tanks up to 40 gallons.",
        "price": Decimal("24.50"),
        "images": ["https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=800"],
        "colors": ["Black"],
        "stock_quantity": 20,
        "category_slug": "fish-products",
    },
    {
        "name": "Oatmeal & Aloe Soothing Pet Shampoo (500ml)",
        "description": "Soap-free, pH-balanced shampoo that calms dry, itchy skin and leaves fur soft and fresh-smelling.",
        "price": Decimal("15.99"),
        "images": ["https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=800"],
        "colors": ["Oatmeal"],
        "stock_quantity": 40,
        "category_slug": "grooming-products",
    },
    {
        "name": "Self-Cleaning Deshedding Slicker Brush",
        "description": "One-click retractable bristle brush that gently removes loose undercoat fur without irritating sensitive skin.",
        "price": Decimal("18.50"),
        "images": ["https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800"],
        "colors": ["Teal", "Coral", "Mint"],
        "stock_quantity": 30,
        "category_slug": "grooming-products",
    },
    {
        "name": "Reflective Padded Nylon Dog Collar",
        "description": "Weather-resistant nylon collar with soft neoprene padding and 360-degree reflective stitching for night walks.",
        "price": Decimal("21.00"),
        "images": ["https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=800"],
        "colors": ["Forest Green", "Crimson", "Midnight Blue"],
        "stock_quantity": 45,
        "category_slug": "accessories-and-toys",
    },
    {
        "name": "Interactive Squeaky Rope & Rubber Tug Toy",
        "description": "Heavy-duty braided cotton rope paired with a natural rubber chew core for hours of fetch and tug-of-war.",
        "price": Decimal("14.99"),
        "images": ["https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800"],
        "colors": ["Orange", "Blue", "Yellow"],
        "stock_quantity": 60,
        "category_slug": "accessories-and-toys",
    },
]


def seed() -> None:
    with Session(engine) as session:
        # 1. Seed Categories
        category_map: dict[str, Category] = {}
        for cat_data in CATEGORIES_DATA:
            existing = session.exec(
                select(Category).where(Category.slug == cat_data["slug"])
            ).first()
            if not existing:
                existing = Category(**cat_data)
                session.add(existing)
                session.commit()
                session.refresh(existing)
            category_map[cat_data["slug"]] = existing

        # 2. Seed Products
        created_products = 0
        for prod_data in PRODUCTS_DATA:
            existing_prod = session.exec(
                select(Product).where(Product.name == prod_data["name"])
            ).first()
            if not existing_prod:
                cat = category_map[prod_data["category_slug"]]
                product = Product(
                    name=prod_data["name"],
                    description=prod_data["description"],
                    price=prod_data["price"],
                    images=prod_data["images"],
                    colors=prod_data["colors"],
                    stock_quantity=prod_data["stock_quantity"],
                    category_id=cat.id,
                )
                session.add(product)
                created_products += 1
        session.commit()

        # 3. Seed Default Admin & Sample Customer
        default_users = [
            {
                "full_name": "PawNest Admin",
                "email": "admin@pawnest.com",
                "password": "AdminPassword123!",
                "role": "admin",
            },
            {
                "full_name": "Nadia PetLover",
                "email": "customer@pawnest.com",
                "password": "CustomerPassword123!",
                "role": "customer",
            },
        ]
        for u_data in default_users:
            existing_user = session.exec(
                select(User).where(User.email == u_data["email"])
            ).first()
            if not existing_user:
                user = User(
                    full_name=u_data["full_name"],
                    email=u_data["email"],
                    hashed_password=hash_password(u_data["password"]),
                    role=u_data["role"],
                )
                session.add(user)
                session.commit()
                session.refresh(user)

                # Create an empty cart for every user
                cart = Cart(user_id=user.id)
                session.add(cart)
                session.commit()

        print(
            f"Seed complete! Categories: {len(category_map)}, "
            f"New products added: {created_products}."
        )


if __name__ == "__main__":
    seed()
