from sqlmodel import Session, select
from app.database import engine
from app.models import Category, Product

def seed_database():
    with Session(engine) as session:
        if session.exec(select(Category)).first():
            return
        bags = Category(name="Bags", slug="bags")
        sweaters = Category(name="Sweaters", slug="sweaters")
        session.add(bags)
        session.add(sweaters)
        session.commit()
        session.refresh(bags)
        session.refresh(sweaters)
        products = [
            Product(name="Everyday Tote Bag", description="A clean, practical tote for daily use.", price=2499, image_url="Images/cream-crochet-tote-bag.jpg", stock=12, category_id=bags.id, is_featured=True),
            Product(name="Classic Backpack", description="A roomy backpack for work, study and travel.", price=3999, image_url="Images/cream-crochet-bag.jpg", stock=8, category_id=bags.id, is_featured=True),
            Product(name="Minimal Crossbody Bag", description="A compact crossbody bag for everyday outings.", price=2899, image_url="Images/rose-bag.jpg", stock=10, category_id=bags.id),
            Product(name="Cozy Knit Sweater", description="A soft knit sweater for cooler days.", price=4599, image_url="Images/Crochet Rose Cardigan.jpg", stock=7, category_id=sweaters.id, is_featured=True),
            Product(name="Classic Crewneck", description="An easy-to-style crewneck sweater.", price=3799, image_url="Images/Crochet Vest.jpg", stock=9, category_id=sweaters.id),
            Product(name="Relaxed Cardigan", description="A relaxed layer for casual outfits.", price=4999, image_url="Images/Crochet Rose Cardigan.jpg", stock=5, category_id=sweaters.id),
        ]
        session.add_all(products)
        session.commit()
