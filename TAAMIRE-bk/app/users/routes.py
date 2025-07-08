from fastapi import APIRouter, Depends, HTTPException, status
from app.models import UserUpdate
from app.database import users_col
from app.utils.security import get_password_hash
from app.deps import get_current_user, admin_required
from bson import ObjectId
from datetime import datetime
import logging

users_router = APIRouter(tags=["Users"])
# Logger setup
logger = logging.getLogger("uvicorn")
logger.setLevel(logging.INFO)

# Get own profile
@users_router.get("/me")
async def get_my_profile(current_user: dict = Depends(get_current_user)):
    current_user.pop("hashed_password", None)
    current_user["id"] = str(current_user["_id"])
    current_user.pop("_id", None)
    return current_user

# ✅ Fixed: Convert _id to ObjectId when querying Mongo
@users_router.put("/me")
async def update_my_profile(updates: UserUpdate, current_user: dict = Depends(get_current_user)):
    """
    Update the current user's profile.
    """
    update_data = updates.dict(exclude_unset=True)
    logger.info(f"update_data to set: {updates}")
    if "password" in update_data:
        update_data["hashed_password"] = get_password_hash(update_data.pop("password"))

    update_data["updated_at"] = datetime.utcnow()

    # ✅ Convert _id string to ObjectId
    user_id = ObjectId(current_user["_id"]) if isinstance(current_user["_id"], str) else current_user["_id"]

    result = await users_col.update_one({"_id": user_id}, {"$set": update_data})

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

    updated_user = await users_col.find_one({"_id": user_id})
    updated_user.pop("hashed_password", None)
    updated_user["id"] = str(updated_user["_id"])
    updated_user.pop("_id", None)

    return updated_user

# Admin: Get all users
@users_router.get("/", dependencies=[Depends(admin_required)])
async def get_all_users():
    users = []
    async for user in users_col.find():
        user["id"] = str(user["_id"])
        user.pop("_id", None)
        user.pop("hashed_password", None)
        users.append(user)
    return {"users": users}  # ✅ Return users in a dictionary for consistency

# Admin: Get user by ID
@users_router.get("/{user_id}", dependencies=[Depends(admin_required)])
async def get_user_by_id(user_id: str):
    try:
        oid = ObjectId(user_id)  # ✅ Convert user_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user ID")

    user = await users_col.find_one({"_id": oid})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user["id"] = str(user["_id"])
    user.pop("_id", None)
    user.pop("hashed_password", None)
    return user

# Admin: Update user by ID
@users_router.put("/{user_id}", dependencies=[Depends(admin_required)])
async def update_user_by_id(user_id: str, updates: UserUpdate):
    try:
        oid = ObjectId(user_id)  # ✅ Convert user_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user ID")

    update_data = updates.dict(exclude_unset=True)
    if "password" in update_data:
        update_data["hashed_password"] = get_password_hash(update_data.pop("password"))

    if "phone_number" in update_data:
        exists = await users_col.find_one({
            "phone_number": update_data["phone_number"],
            "_id": {"$ne": oid}
        })
        if exists:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Phone number already used")

    update_data["updated_at"] = datetime.utcnow()
    result = await users_col.update_one({"_id": oid}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

    user = await users_col.find_one({"_id": oid})
    user["id"] = str(user["_id"])
    user.pop("_id", None)
    user.pop("hashed_password", None)
    return user

# Admin: Delete user by ID
@users_router.delete("/{user_id}", dependencies=[Depends(admin_required)])
async def delete_user_by_id(user_id: str):
    try:
        oid = ObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user ID")

    user = await users_col.find_one({"_id": oid})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    result = await users_col.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not deleted")

    return {"message": "User deleted"}

# Admin: Approve pending user
@users_router.put("/pending/{user_id}/approve", dependencies=[Depends(admin_required)])
async def approve_pending_user(user_id: str):
    try:
        oid = ObjectId(user_id)  # ✅ Convert user_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user ID")

    result = await users_col.update_one({"_id": oid}, {"$set": {"status": "approved"}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

    return {"message": "User approved"}

# Admin: Reject pending user
@users_router.put("/pending/{user_id}/reject", dependencies=[Depends(admin_required)])
async def reject_pending_user(user_id: str):
    try:
        oid = ObjectId(user_id)  # ✅ Convert user_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user ID")

    result = await users_col.update_one({"_id": oid}, {"$set": {"status": "rejected"}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

    return {"message": "User rejected"}

# Admin: Delete subadmin
@users_router.delete("/subadmins/{subadmin_id}", dependencies=[Depends(admin_required)])
async def delete_subadmin(subadmin_id: str):
    try:
        oid = ObjectId(subadmin_id)  # ✅ Convert subadmin_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid subadmin ID")

    result = await users_col.delete_one({"_id": oid, "role": "subadmin"})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Subadmin not found")

    return {"message": "Subadmin deleted"}

# Admin: Update subadmin
@users_router.put("/subadmins/{subadmin_id}", dependencies=[Depends(admin_required)])
async def update_subadmin(subadmin_id: str, updates: dict):
    try:
        oid = ObjectId(subadmin_id)  # ✅ Convert subadmin_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid subadmin ID")

    result = await users_col.update_one({"_id": oid, "role": "subadmin"}, {"$set": updates})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Subadmin not found or no changes made")

    updated = await users_col.find_one({"_id": oid})
    updated["id"] = str(updated["_id"])
    updated.pop("_id", None)
    return updated
