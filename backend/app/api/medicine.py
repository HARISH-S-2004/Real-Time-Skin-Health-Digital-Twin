from fastapi import APIRouter, Depends
from typing import List

from app.core.database import get_database
from app.core.security import get_current_user
from app.schemas.schemas import MedicineResponse

router = APIRouter()

@router.get("/recommendations", response_model=List[MedicineResponse])
async def get_medicine_recommendations(
    current_user: dict = Depends(get_current_user),
    db = Depends(get_database)
):
    """
    Get personalized medicine recommendations based on skin analysis
    """
    
    # Get user's latest skin analysis
    latest_scan = await db.scans.find_one(
        {"user_id": current_user["user_id"]},
        sort=[("created_at", -1)]
    )
    
    if not latest_scan:
        # Return general recommendations if no scan history
        query = {}
    else:
        # Filter by detected conditions
        conditions = latest_scan["analysis"].get("conditions", [])
        query = {"recommended_for": {"$in": conditions}} if conditions else {}
    
    medicines = await db.medicines.find(query).limit(10).to_list(length=10)
    
    return [MedicineResponse(
        id=str(med["_id"]),
        name=med["name"],
        purpose=med["purpose"],
        dosage=med["dosage"],
        frequency=med["frequency"],
        duration=med["duration"],
        warnings=med.get("warnings", []),
        side_effects=med.get("side_effects", []),
        recommended_for=med.get("recommended_for", [])
    ) for med in medicines]

@router.get("/", response_model=List[MedicineResponse])
async def list_medicines(
    skip: int = 0,
    limit: int = 20,
    db = Depends(get_database)
):
    """List all medicines"""
    
    medicines = await db.medicines.find({}).skip(skip).limit(limit).to_list(length=limit)
    
    return [MedicineResponse(
        id=str(med["_id"]),
        name=med["name"],
        purpose=med["purpose"],
        dosage=med["dosage"],
        frequency=med["frequency"],
        duration=med["duration"],
        warnings=med.get("warnings", []),
        side_effects=med.get("side_effects", []),
        recommended_for=med.get("recommended_for", [])
    ) for med in medicines]

@router.post("/seed")
async def seed_medicines(db = Depends(get_database)):
    """Seed database with sample medicines (for development)"""
    
    sample_medicines = [
        {
            "name": "Tretinoin 0.025% Cream",
            "purpose": "Retinoid for acne and anti-aging",
            "dosage": "Apply pea-sized amount to face",
            "frequency": "Once daily at night",
            "duration": "8-12 weeks for visible results",
            "warnings": [
                "Start slowly to minimize irritation",
                "Use sunscreen during the day",
                "Avoid if pregnant or breastfeeding"
            ],
            "side_effects": ["Dryness", "Peeling", "Redness", "Sun sensitivity"],
            "recommended_for": ["Mild Acne", "Fine Lines", "Hyperpigmentation"]
        },
        {
            "name": "Niacinamide 5% Gel",
            "purpose": "Reduces inflammation and hyperpigmentation",
            "dosage": "Apply thin layer to affected areas",
            "frequency": "Twice daily (morning and evening)",
            "duration": "Ongoing use for maintenance",
            "warnings": ["Patch test recommended", "Generally well-tolerated"],
            "side_effects": ["Mild tingling (rare)", "Redness (rare)"],
            "recommended_for": ["Sun Damage", "Hyperpigmentation", "Inflammation", "Large Pores"]
        },
        {
            "name": "Hydroquinone 2% Cream",
            "purpose": "Lightens dark spots and melasma",
            "dosage": "Apply to dark spots only",
            "frequency": "Once or twice daily",
            "duration": "3-6 months maximum, then take a break",
            "warnings": [
                "Do not use for extended periods",
                "Consult dermatologist for monitoring",
                "Avoid sun exposure",
                "Not for use during pregnancy"
            ],
            "side_effects": ["Irritation", "Ochronosis (with prolonged use)"],
            "recommended_for": ["Melasma", "Sun Damage", "Hyperpigmentation"]
        },
        {
            "name": "Benzoyl Peroxide 2.5% Gel",
            "purpose": "Antibacterial treatment for acne",
            "dosage": "Apply thin layer to affected areas",
            "frequency": "Once or twice daily",
            "duration": "Ongoing as needed",
            "warnings": [
                "May bleach fabrics",
                "Start with lower concentration",
                "Avoid eye area"
            ],
            "side_effects": ["Dryness", "Peeling", "Irritation"],
            "recommended_for": ["Mild Acne", "Moderate Acne", "Bacterial Infections"]
        },
        {
            "name": "Salicylic Acid 2% Serum",
            "purpose": "Exfoliates and unclogs pores",
            "dosage": "Apply to clean, dry skin",
            "frequency": "Once daily, preferably at night",
            "duration": "Ongoing use",
            "warnings": [
                "May increase sun sensitivity",
                "Avoid if allergic to aspirin",
                "Do not use with other exfoliants initially"
            ],
            "side_effects": ["Dryness", "Peeling", "Mild tingling"],
            "recommended_for": ["Mild Acne", "Large Pores", "Rough Texture"]
        }
    ]
    
    # Clear existing medicines (for demo)
    await db.medicines.delete_many({})
    
    # Insert sample medicines
    await db.medicines.insert_many(sample_medicines)
    
    return {"message": f"Seeded {len(sample_medicines)} medicines"}
