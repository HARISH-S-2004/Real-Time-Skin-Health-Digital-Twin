from pydantic_settings import BaseSettings
from typing import List, Union
from pydantic import model_validator
import os

class Settings(BaseSettings):
    # MongoDB
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "skin_health_db"
    
    # JWT
    JWT_SECRET_KEY: str = "your-secret-key-change-in-production-min-32-chars-long"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # CORS - can be list or comma-separated string
    ALLOWED_ORIGINS: Union[List[str], str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:8080",
    ]
    
    # API
    API_V1_PREFIX: str = "/api"
    PROJECT_NAME: str = "Skin Health Digital Twin API"
    DEBUG: bool = True
    
    # Paths
    MODEL_PATH: str = "./models"
    UPLOAD_DIR: str = "./uploads"
    
    # Google Maps
    GOOGLE_MAPS_API_KEY: str = ""
    
    # Hugging Face
    HF_TOKEN: str = ""
    
    @model_validator(mode='before')
    @classmethod
    def validate_origins(cls, data):
        """Convert comma-separated ALLOWED_ORIGINS to list"""
        if isinstance(data.get('ALLOWED_ORIGINS'), str):
            origins = data['ALLOWED_ORIGINS']
            if ',' in origins:
                data['ALLOWED_ORIGINS'] = [o.strip() for o in origins.split(',')]
        return data
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = 'ignore'  # Ignore extra fields from .env

settings = Settings()
