from datetime import datetime
from bson import ObjectId
from fastapi import HTTPException

from app.database import companies_col, projects_col
from app.models import CompanyCreate, CompanyUpdate, ProjectCreate


async def create_company(data: CompanyCreate, owner_id=None):
    try:
        doc = {
            "name": data.name,
            "description": data.description,
            "created_at": datetime.utcnow(),
            "owner_id": owner_id,
        }

        # Optional category_id if passed (must be string convertible to ObjectId)
        if hasattr(data, "category_id") and data.category_id:
            doc["category_id"] = ObjectId(data.category_id)

        result = await companies_col.insert_one(doc)
        doc["id"] = str(result.inserted_id)
        return doc
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating company: {str(e)}")


async def update_company(company_id: str, updates: CompanyUpdate):
    try:
        oid = ObjectId(company_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid company ID")

    update_data = updates.dict(exclude_unset=True)
    if "category_id" in update_data:
        try:
            update_data["category_id"] = ObjectId(update_data["category_id"])
        except:
            raise HTTPException(status_code=400, detail="Invalid category ID")

    await companies_col.update_one({"_id": oid}, {"$set": update_data})
    doc = await companies_col.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Company not found")
    doc["id"] = str(doc.pop("_id"))
    return doc


async def delete_company(company_id: str):
    try:
        oid = ObjectId(company_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid company ID")

    result = await companies_col.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Company not found")

    return {"message": "Deleted"}
