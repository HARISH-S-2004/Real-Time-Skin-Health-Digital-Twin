from fastapi import APIRouter, Depends, HTTPException, status
from typing import List

from app.core.database import get_database
from app.core.security import get_current_user
from app.schemas.schemas import ProductResponse

router = APIRouter()

@router.get("/recommendations", response_model=List[ProductResponse])
async def get_product_recommendations(
    category: str = None,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_database)
):
    """
    Get personalized product recommendations based on skin analysis
    """
    
    # Get user's latest skin analysis
    latest_scan = await db.scans.find_one(
        {"user_id": current_user["user_id"]},
        sort=[("created_at", -1)]
    )
    
    # Build query
    query = {}
    if category:
        query["category"] = category.capitalize()
    
    # Get products
    products = await db.products.find(query).to_list(length=50)
    
    # Calculate match scores based on skin analysis
    if latest_scan:
        conditions = latest_scan["analysis"].get("conditions", [])
        skin_score = latest_scan["analysis"].get("health_score", 50)
        
        for product in products:
            # Simple matching algorithm
            match_score = 70  # Base score
            
            # Match based on concerns
            product_concerns = set(product.get("concerns", []))
            if product_concerns.intersection(set(conditions)):
                match_score += 15
            
            # Adjust based on skin health score
            if skin_score < 60:
                if "Repair" in product.get("benefits", []):
                    match_score += 10
            elif skin_score > 80:
                if "Maintenance" in product.get("benefits", []):
                    match_score += 10
            
            product["match_score"] = min(match_score, 100)
    else:
        # Default match scores
        for product in products:
            product["match_score"] = 75
    
    # Sort by match score
    products.sort(key=lambda x: x.get("match_score", 0), reverse=True)
    
    # Convert to response model
    results = []
    for product in products:
        results.append(ProductResponse(
            id=str(product["_id"]),
            name=product["name"],
            category=product["category"],
            description=product["description"],
            price=product["price"],
            ingredients=product.get("ingredients", []),
            skin_types=product.get("skin_types", []),
            concerns=product.get("concerns", []),
            match_score=product.get("match_score"),
            image_url=product.get("image_url")
        ))
    
    return results

@router.get("/", response_model=List[ProductResponse])
async def list_products(
    category: str = None,
    skip: int = 0,
    limit: int = 20,
    db = Depends(get_database)
):
    """List all products"""
    
    query = {}
    if category:
        query["category"] = category.capitalize()
    
    products = await db.products.find(query).skip(skip).limit(limit).to_list(length=limit)
    
    return [ProductResponse(
        id=str(product["_id"]),
        name=product["name"],
        category=product["category"],
        description=product["description"],
        price=product["price"],
        ingredients=product.get("ingredients", []),
        skin_types=product.get("skin_types", []),
        concerns=product.get("concerns", []),
        image_url=product.get("image_url")
    ) for product in products]

@router.post ("/seed")
async def seed_products(db = Depends(get_database)):
    """Seed database with sample products (for development)"""
    
    sample_products = [
        {
            "name": "Gentle Hydrating Cleanser",
            "category": "Cleanser",
            "description": "Perfect for sensitive skin with gentle, non-irritating formula",
            "price": 24.99,
            "ingredients": ["Glycerin", "Hyaluronic Acid", "Ceramides"],
            "skin_types": ["Sensitive", "Dry", "Normal"],
            "concerns": ["Dehydration", "Sensitivity"],
            "benefits": ["Hydration", "Gentle Cleaning"]
        },
        {
            "name": "Niacinamide Serum 10%",
            "category": "Serum",
            "description": "Targets hyperpigmentation and improves skin texture",
            "price": 15.99,
            "ingredients": ["Niacinamide", "Zinc", "Hyaluronic Acid"],
            "skin_types": ["All"],
            "concerns": ["Sun Damage", "Hyperpigmentation", "Large Pores"],
            "benefits": ["Brightening", "Pore Minimizing"]
        },
        {
            "name": "Daily Moisturizer SPF 30",
            "category": "Moisturizer",
            "description": "Hydrating formula with broad-spectrum sun protection",
            "price": 32.99,
            "ingredients": ["Hyaluronic Acid", "SPF 30", "Vitamin E"],
            "skin_types": ["All"],
            "concerns": ["Dehydration", "Sun Protection"],
            "benefits": ["Hydration", "UV Protection", "Maintenance"]
        }
    ]
    
    # Clear existing products (for demo)
    await db.products.delete_many({})
    
    # Insert sample products
    await db.products.insert_many(sample_products)
    
    return {"message": f"Seeded {len(sample_products)} products"}
