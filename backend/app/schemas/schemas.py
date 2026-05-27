from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

# ========================================
# User Schemas
# ========================================

class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    avatar_data: Optional[str] = None  # Base64 encoded image string
    phone: Optional[str] = None
    
    class Config:
        from_attributes = True

class UserResponse(UserBase):
    id: str
    created_at: datetime
    avatar_data: Optional[str] = None  # Return avatar data
    phone: Optional[str] = None
    
    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# ========================================
# Scan Schemas
# ========================================

class ScanAnalysis(BaseModel):
    health_score: float = Field(..., ge=0, le=100)
    hydration: float = Field(..., ge=0, le=100)
    pore_quality: float = Field(..., ge=0, le=100)
    pigmentation: float = Field(..., ge=0, le=100)
    texture: float = Field(..., ge=0, le=100)
    elasticity: float = Field(..., ge=0, le=100)
    radiance: float = Field(..., ge=0, le=100)
    conditions: list[str] = []
    
    # New detailed metrics
    active_pimples: int = 0
    pimple_marks: int = 0
    scars: int = 0
    dark_circles: str = "None"  # None, Mild, Moderate, Severe
    pigmentation_area: float = 0.0  # Percentage
    actual_age: int = 25
    skin_age: int = 25
    skin_type: str = "Normal"  # Oily, Dry, Normal, Combination
    open_pores: str = "Low"  # Low, Medium, High
    wrinkles: str = "None"   # None, Fine Lines, Deep
    melasma: str = "None"    # None, Mild, Severe

class ScanCreate(BaseModel):
    image_path: str
    analysis: ScanAnalysis

class ScanResponse(BaseModel):
    id: str
    user_id: str
    image_url: str
    analysis: ScanAnalysis
    scan_model_url: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# ========================================
# Product Schemas
# ========================================

class ProductBase(BaseModel):
    name: str
    category: str
    description: str
    price: float
    ingredients: list[str] = []
    skin_types: list[str] = []
    concerns: list[str] = []

class ProductResponse(ProductBase):
    id: str
    match_score: Optional[float] = None
    image_url: Optional[str] = None
    
    class Config:
        from_attributes = True

# ========================================
# Medicine Schemas
# ========================================

class MedicineBase(BaseModel):
    name: str
    purpose: str
    dosage: str
    frequency: str
    duration: str
    warnings: list[str] = []
    side_effects: list[str] = []

class MedicineResponse(MedicineBase):
    id: str
    recommended_for: list[str] = []
    
    class Config:
        from_attributes = True

# ========================================
# Specialist Schemas
# ========================================

class SpecialistLocation(BaseModel):
    type: str = "Point"
    coordinates: list[float]  # [longitude, latitude]

class SpecialistBase(BaseModel):
    name: str
    specialty: str
    rating: float = Field(..., ge=0, le=5)
    reviews_count: int = 0
    experience_years: int
    address: str
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    location: SpecialistLocation

class SpecialistResponse(SpecialistBase):
    id: str
    distance: Optional[float] = None  # Distance in km from user
    
    class Config:
        from_attributes = True

# ========================================
# Color Suggestion Schemas
# ========================================

class ColorSuggestion(BaseModel):
    name: str
    hex: str
    category: str  # 'best', 'good', 'avoid'

class SkinToneAnalysis(BaseModel):
    tone_name: str
    tone_hex: str
    undertone: str  # 'warm', 'cool', 'neutral'
    description: str
    best_colors: list[ColorSuggestion]
    good_colors: list[ColorSuggestion]
    avoid_colors: list[ColorSuggestion]
