from fastapi import APIRouter, HTTPException, Depends, status
from bson import ObjectId
from datetime import datetime
from app.core.database import get_database
from app.core.security import get_current_user
from app.schemas.schemas import UserUpdate, UserResponse

router = APIRouter()

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: dict = Depends(get_current_user), db=Depends(get_database)):
    """
    Get current user profile
    """
    user_id = current_user["user_id"]
    try:
        user = await db.users.find_one({"_id": ObjectId(user_id)})
    except:
        user = await db.users.find_one({"_id": user_id})
        
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user["id"] = str(user["_id"])
    return user

@router.put("/me", response_model=UserResponse)
async def update_user_me(user_update: UserUpdate, current_user: dict = Depends(get_current_user), db=Depends(get_database)):
    """
    Update current user profile (name, phone, avatar)
    """
    user_id = current_user["user_id"]
    
    # Prepare update data
    update_data = {k: v for k, v in user_update.dict().items() if v is not None}
    
    if not update_data:
        # If no data provided, just return current user
        try:
             user = await db.users.find_one({"_id": ObjectId(user_id)})
        except:
             user = await db.users.find_one({"_id": user_id})
             
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
            
        user["id"] = str(user["_id"])
        return user
        
    update_data["updated_at"] = datetime.utcnow()
    
    # Handle ObjectId conversion
    try:
        oid = ObjectId(user_id)
    except:
        oid = user_id
    
    # Update in DB
    result = await db.users.update_one(
        {"_id": oid},
        {"$set": update_data}
    )
    
    # Fetch updated user
    updated_user = await db.users.find_one({"_id": oid})
    
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    updated_user["id"] = str(updated_user["_id"])
    
    return updated_user
