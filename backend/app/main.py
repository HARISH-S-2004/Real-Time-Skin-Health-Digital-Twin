from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

from app.api import auth, scan, products, medicine, specialists, users
from app.core.config import settings
from app.core.database import connect_to_mongo, close_mongo_connection

# Load environment variables
load_dotenv()

# Lifespan context manager for startup and shutdown
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    
    # Create upload directory if it doesn't exist
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.MODEL_PATH, exist_ok=True)
    
    print(f"API - {settings.PROJECT_NAME} started successfully!")
    print(f"Docs - http://localhost:8000/docs")
    
    yield
    
    # Shutdown
    await close_mongo_connection()
    print("Application shutdown complete")

# Create FastAPI app
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="AI-powered skin health analysis and dermatology companion API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS middleware - Allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
if os.path.exists(settings.UPLOAD_DIR):
    app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

if os.path.exists("models"):
    app.mount("/models", StaticFiles(directory="models"), name="models")

# Include routers
app.include_router(auth.router, prefix=f"{settings.API_V1_PREFIX}/auth", tags=["Authentication"])
app.include_router(users.router, prefix=f"{settings.API_V1_PREFIX}/users", tags=["Users"])
app.include_router(scan.router, prefix=f"{settings.API_V1_PREFIX}/scan", tags=["Skin Scan"])
app.include_router(products.router, prefix=f"{settings.API_V1_PREFIX}/products", tags=["Products"])
app.include_router(medicine.router, prefix=f"{settings.API_V1_PREFIX}/medicine", tags=["Medicine"])
app.include_router(specialists.router, prefix=f"{settings.API_V1_PREFIX}/specialists", tags=["Specialists"])

# Health check endpoint
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "api": "operational"
    }

# Mount Web Frontend (Serve static files)
# Calculate path to web directory (relative to this file)
# backend/app/main.py -> backend/app -> backend -> web
web_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../web"))

if os.path.exists(web_path):
    print(f"Static - Mounting web app at: {web_path}")
    app.mount("/", StaticFiles(directory=web_path, html=True), name="web")
else:
    print(f"Warning - Web directory not found at: {web_path}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )
