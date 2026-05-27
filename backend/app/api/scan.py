from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from datetime import datetime
from bson import ObjectId
import os
import uuid
from PIL import Image
import io
from typing import Optional

from app.core.database import get_database
from app.core.security import get_current_user, get_current_user_optional
from app.core.config import settings
from app.schemas.schemas import ScanResponse, ScanAnalysis
from app.services.ml_service import analyze_skin_image

router = APIRouter()

@router.post("/analyze", response_model=ScanResponse)
async def analyze_face_scan(
    image: UploadFile = File(...),
    db = Depends(get_database),
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    """
    Analyze uploaded face image using AI/ML models
    """
    
    # Use demo user if not authenticated (for testing)
    if not current_user:
        current_user = {"user_id": "demo-user", "email": "demo@example.com"}
    
    # Validate image
    if not image.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image"
        )
    
    try:
        # Read and validate image
        contents = await image.read()
        img = Image.open(io.BytesIO(contents))
        
        # Save image
        file_extension = image.filename.split('.')[-1]
        filename = f"{uuid.uuid4()}.{file_extension}"
        filepath = os.path.join(settings.UPLOAD_DIR, filename)
        
        img.save(filepath)
        image_url = f"/uploads/{filename}"
        
        # Perform AI analysis
        analysis_result = await analyze_skin_image(filepath)
        
        # Create scan record
        scan_dict = {
            "user_id": current_user["user_id"],
            "image_path": filepath,
            "image_url": image_url,
            "analysis": analysis_result,
            "created_at": datetime.utcnow()
        }
        
        result = await db.scans.insert_one(scan_dict)
        scan_id = str(result.inserted_id)
        
        # Update user's latest scan (only if real user)
        if current_user["user_id"] != "demo-user":
            try:
                await db.users.update_one(
                    {"_id": ObjectId(current_user["user_id"])},
                    {
                        "$set": {
                            "latest_scan_id": scan_id,
                            "updated_at": datetime.utcnow()
                        }
                    }
                )
            except:
                pass  # Ignore if user doesn't exist
        
        return ScanResponse(
            id=scan_id,
            user_id=current_user["user_id"],
            image_url=image_url,
            analysis=ScanAnalysis(**analysis_result),
            scan_model_url=analysis_result.get("scan_model_url"),
            created_at=scan_dict["created_at"]
        )
        
    except Exception as e:
        # Clean up file if analysis fails
        if 'filepath' in locals() and os.path.exists(filepath):
            os.remove(filepath)
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Image analysis failed: {str(e)}"
        )

@router.get("/history")
async def get_scan_history(
    limit: int = 10,
    skip: int = 0,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_database)
):
    """Get user's scan history"""
    
    scans = await db.scans.find(
        {"user_id": current_user["user_id"]}
    ).sort("created_at", -1).skip(skip).limit(limit).to_list(length=limit)
    
    return [{
        "id": str(scan["_id"]),
        "user_id": scan["user_id"],
        "image_url": scan["image_url"],
        "analysis": scan["analysis"],
        "created_at": scan["created_at"]
    } for scan in scans]

@router.get("/{scan_id}", response_model=ScanResponse)
async def get_scan_by_id(
    scan_id: str,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_database)
):
    """Get specific scan by ID"""
    
    try:
        scan = await db.scans.find_one({
            "_id": ObjectId(scan_id),
            "user_id": current_user["user_id"]
        })
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid scan ID"
        )
    
    if not scan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scan not found"
        )
    
    return ScanResponse(
        id=str(scan["_id"]),
        user_id=scan["user_id"],
        image_url=scan["image_url"],
        analysis=ScanAnalysis(**scan["analysis"]),
        created_at=scan["created_at"]
    )

@router.delete("/{scan_id}")
async def delete_scan(
    scan_id: str,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_database)
):
    """Delete a scan"""
    
    try:
        scan = await db.scans.find_one({
            "_id": ObjectId(scan_id),
            "user_id": current_user["user_id"]
        })
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid scan ID"
        )
    
    if not scan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scan not found"
        )
    
    # Delete image file
    if os.path.exists(scan["image_path"]):
        os.remove(scan["image_path"])
    
    # Delete database record
    await db.scans.delete_one({"_id": ObjectId(scan_id)})
    
    return {"message": "Scan deleted successfully"}
