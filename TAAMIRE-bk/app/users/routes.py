from fastapi import APIRouter, Depends, HTTPException, status, Query
from app.models import UserUpdate, ProjectCreate, ProjectUpdate, ProjectResponse,  UserMinimalResponse
from app.database import users_col, projects_col
from app.utils.security import get_password_hash
from app.deps import get_current_user, admin_required
from bson import ObjectId
from datetime import datetime
import logging
from app.users.crud import get_projects_by_user
from typing import List
from uuid import uuid4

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

@users_router.get("/me/by-phone", response_model=UserMinimalResponse)
async def get_user_by_phone(
    phone: str = Query(..., description="Phone number to search"),
    current_user: dict = Depends(get_current_user)
):
    print("👤 Current user in /me/by-phone:", current_user)
    if current_user["role"] not in ["company", "Super Admin"]:
        raise HTTPException(status_code=403, detail="Unauthorized")

    user = await users_col.find_one({"phone_number": phone})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "id": str(user["_id"]),
        "phone_number": user.get("phone_number"),
        "name_fr": user.get("name_fr"),
        "role": user.get("role"),
    }
# User view linked projects
@users_router.get("/{user_id}/client_projects", response_model=List[ProjectResponse])
async def get_projects_for_user(user_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "owner" and current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized")

    # A client can only view their own projects
    if current_user["role"] == "owner" and str(current_user["_id"]) != user_id:
        raise HTTPException(status_code=403, detail="You can only view your own projects.")

    return await get_projects_by_user(user_id)

@users_router.post("/me/projects", response_model=ProjectResponse)
async def create_project_for_self(
    data: ProjectCreate,
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] != "company":
        raise HTTPException(status_code=403, detail="Only company users can create projects.")

    doc = data.dict()

    # 🔧 Fix 1: Convert ObjectId to str
    doc["company_user_id"] = str(current_user["_id"])
    doc["created_at"] = datetime.utcnow()

    # 🔧 Fix 2: Assign unique IDs to milestones
    for m in doc.get("milestones", []):
        m["id"] = uuid4().hex

    result = await projects_col.insert_one(doc)

    # 🔧 Prepare final response document
    doc["id"] = str(result.inserted_id)

    return ProjectResponse(**doc)

@users_router.get("/me/projects", response_model=List[ProjectResponse])
async def get_own_projects(current_user: dict = Depends(get_current_user)):
    print("👤 Current user in /me/projects:", current_user)
    if current_user["role"] != "company":
        raise HTTPException(status_code=403, detail="Only company users can view their projects.")

    projects = []
    async for p in projects_col.find({"company_user_id": str(current_user["_id"])}):
        p["id"] = str(p["_id"])
        projects.append(ProjectResponse(**p))
    return projects

@users_router.put("/me/projects/{project_id}", response_model=ProjectResponse)
async def update_project_for_self(
    project_id: str,
    updates: ProjectUpdate,
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] != "company":
        raise HTTPException(status_code=403, detail="Only company users can update projects.")

    try:
        oid = ObjectId(project_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid project ID")

    project = await projects_col.find_one({
        "_id": oid,
        "company_user_id": str(current_user["_id"])
    })
    if not project:
        raise HTTPException(status_code=404, detail="Project not found or unauthorized")

    update_data = updates.dict(exclude_unset=True)

    # ✅ Patch: Ensure each milestone has an id
    if "milestones" in update_data:
        for m in update_data["milestones"]:
            if "id" not in m or not m["id"]:
                m["id"] = uuid4().hex

    await projects_col.update_one({"_id": oid}, {"$set": update_data})

    updated = await projects_col.find_one({"_id": oid})
    updated["id"] = str(updated["_id"])

    return ProjectResponse(**updated)

@users_router.delete("/me/projects/{project_id}")
async def delete_project_for_self(
    project_id: str,
    current_user: dict = Depends(get_current_user),
):
    if current_user["role"] != "company":
        raise HTTPException(status_code=403, detail="Only company users can delete projects.")

    try:
        oid = ObjectId(project_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid project ID")

    project = await projects_col.find_one({
        "_id": oid,
        "company_user_id": str(current_user["_id"])
    })
    if not project:
        raise HTTPException(status_code=404, detail="Project not found or unauthorized")

    await projects_col.delete_one({"_id": oid})
    return {"message": "Project deleted"}
