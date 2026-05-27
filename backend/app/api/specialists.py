from fastapi import APIRouter, Depends, Query
from typing import List, Optional

from app.core.database import get_database
from app.core.security import get_current_user
from app.schemas.schemas import SpecialistResponse

router = APIRouter()

@router.get("/nearby", response_model=List[SpecialistResponse])
async def get_nearby_specialists(
    latitude: float = Query(..., description="User's latitude"),
    longitude: float = Query(..., description="User's longitude"),
    max_distance_km: float = Query(10, description="Maximum distance in kilometers"),
    specialty: Optional[str] = None,
    limit: int = 20,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_database)
):
    """
    Find dermatologists near user's location using geospatial query
    """
    
    # Build geospatial query
    query = {
        "location": {
            "$near": {
                "$geometry": {
                    "type": "Point",
                    "coordinates": [longitude, latitude]
                },
                "$maxDistance": max_distance_km * 1000  # Convert km to meters
            }
        }
    }
    
    # Add specialty filter if provided
    if specialty:
        query["specialty"] = specialty
    
    specialists = await db.specialists.find(query).limit(limit).to_list(length=limit)
    
    # Calculate distance for each specialist
    results = []
    for specialist in specialists:
        # Simple distance calculation (in km)
        coords = specialist["location"]["coordinates"]
        spec_long, spec_lat = coords[0], coords[1]
        
        # Haversine-like approximation (simplified)
        distance = calculate_distance(latitude, longitude, spec_lat, spec_long)
        
        results.append(SpecialistResponse(
            id=str(specialist["_id"]),
            name=specialist["name"],
            specialty=specialist["specialty"],
            rating=specialist["rating"],
            reviews_count=specialist.get("reviews_count", 0),
            experience_years=specialist["experience_years"],
            address=specialist["address"],
            phone=specialist.get("phone"),
            email=specialist.get("email"),
            location=specialist["location"],
            distance=round(distance, 2)
        ))
    
    return results

@router.get("/", response_model=List[SpecialistResponse])
async def list_specialists(
    specialty: Optional[str] = None,
    skip: int = 0,
    limit: int = 20,
    db = Depends(get_database)
):
    """List all specialists"""
    
    query = {}
    if specialty:
        query["specialty"] = specialty
    
    specialists = await db.specialists.find(query).skip(skip).limit(limit).to_list(length=limit)
    
    return [SpecialistResponse(
        id=str(spec["_id"]),
        name=spec["name"],
        specialty=spec["specialty"],
        rating=spec["rating"],
        reviews_count=spec.get("reviews_count", 0),
        experience_years=spec["experience_years"],
        address=spec["address"],
        phone=spec.get("phone"),
        email=spec.get("email"),
        location=spec["location"]
    ) for spec in specialists]

@router.post("/seed")
async def seed_specialists(db = Depends(get_database)):
    """Seed database with sample specialists (for development)"""
    
    sample_specialists = [
        {
            "name": "Dr. Sarah Johnson",
            "specialty": "Board Certified Dermatologist",
            "rating": 4.8,
            "reviews_count": 156,
            "experience_years": 12,
            "address": "123 Medical Plaza, New Delhi, India",
            "phone": "+91-11-2345-6789",
            "email": "dr.johnson@skinhealth.com",
            "location": {
                "type": "Point",
                "coordinates": [77.2090, 28.6139]  # [longitude, latitude]
            }
        },
        {
            "name": "Dr. Michael Chen",
            "specialty": "Cosmetic Dermatology",
            "rating": 4.9,
            "reviews_count": 203,
            "experience_years": 15,
            "address": "456 Wellness Center, New Delhi, India",
            "phone": "+91-11-3456-7890",
            "email": "dr.chen@cosmeticderm.com",
            "location": {
                "type": "Point",
                "coordinates": [77.2100, 28.6180]
            }
        },
        {
            "name": "Dr. Emily Rodriguez",
            "specialty": "Pediatric Dermatology",
            "rating": 4.7,
            "reviews_count": 98,
            "experience_years": 8,
            "address": "789 Children's Clinic, New Delhi, India",
            "phone": "+91-11-4567-8901",
            "email": "dr.rodriguez@pedsderm.com",
            "location": {
                "type": "Point",
                "coordinates": [77.2150, 28.6100]
            }
        },
        {
            "name": "Dr. Raj Patel",
            "specialty": "Medical Dermatology",
            "rating": 4.9,
            "reviews_count": 245,
            "experience_years": 18,
            "address": "321 Medical Tower, New Delhi, India",
            "phone": "+91-11-5678-9012",
            "email": "dr.patel@medderm.com",
            "location": {
                "type": "Point",
                "coordinates": [77.2050, 28.6200]
            }
        }
    ]
    
    # Clear existing specialists (for demo)
    await db.specialists.delete_many({})
    
    # Insert sample specialists
    await db.specialists.insert_many(sample_specialists)
    
    # Create geospatial index
    await db.specialists.create_index([("location", "2dsphere")])
    
    return {"message": f"Seeded {len(sample_specialists)} specialists"}

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate distance between two points using Haversine formula
    Returns distance in kilometers
    """
    from math import radians, sin, cos, sqrt, atan2
    
    R = 6371  # Earth's radius in kilometers
    
    lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * atan2(sqrt(a), sqrt(1-a))
    
    return R * c
