from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime

from app.database import categories_col, products_col, companies_col
from app.models import CategoryCreate, CategoryUpdate, CategoryResponse
from app.deps import get_current_user

router = APIRouter(tags=["Categories"])


@router.get("/", response_model=list[dict])
async def get_all_categories():
    """
    Fetch all categories.
    """
    categories = []
    async for category in categories_col.find():
        category["id"] = str(category["_id"])
        category.pop("_id", None)
        categories.append(category)
    return categories


@router.post("/", response_model=CategoryResponse)
async def create_category(category: CategoryCreate, current_user: dict = Depends(get_current_user)):
    """
    Admin-only: Create a new category.
    """
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Only admin can create categories")

    existing = await categories_col.find_one({
        "name_fr": category.name_fr,
        "name_ar": category.name_ar,
    })
    if existing:
        raise HTTPException(status_code=409, detail="Category already exists")

    doc = {
        "name_fr": category.name_fr,
        "name_ar": category.name_ar,
        "icon": category.icon,
        "created_at": datetime.utcnow(),
    }

    result = await categories_col.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    return doc


@router.put("/{category_id}")
async def update_category(category_id: str, updates: dict, current_user: dict = Depends(get_current_user)):
    """
    Admin-only: Update a category by ID.
    """
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Only admin can update categories")

    try:
        oid = ObjectId(category_id)  # ✅ Convert category_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid category ID")

    result = await categories_col.update_one({"_id": oid}, {"$set": updates})
    if result.modified_count == 0:  # ✅ Check if the category was actually updated
        raise HTTPException(status_code=404, detail="Category not found or no changes made")

    updated = await categories_col.find_one({"_id": oid})
    updated["id"] = str(updated["_id"])
    return updated


@router.delete("/{category_id}")
async def delete_category(category_id: str, current_user: dict = Depends(get_current_user)):
    """
    Admin-only: Delete a category if it contains no products.
    """
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Only admin can delete categories")

    try:
        oid = ObjectId(category_id)  # ✅ Convert category_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid category ID")

    # Prevent deleting a category that still has related records
    product_exists = await products_col.find_one({"category_id": oid})
    company_exists = await companies_col.find_one({"category_id": oid})
    if product_exists or company_exists:
        raise HTTPException(status_code=400, detail="Category has related products or companies")
    
    result = await categories_col.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")

    return {"message": "Category deleted successfully"}

