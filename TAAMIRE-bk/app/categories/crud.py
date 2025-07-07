from app.database import categories_col
from app.models import CategoryCreate, CategoryUpdate
from datetime import datetime
from bson import ObjectId

async def create_category(data: CategoryCreate):
    doc = {
        "name": data.name,
        "created_at": datetime.utcnow()
    }
    result = await categories_col.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    return doc

async def update_category(category_id: str, updates: CategoryUpdate):
    oid = ObjectId(category_id)
    update_data = updates.dict(exclude_unset=True)
    await categories_col.update_one({"_id": oid}, {"$set": update_data})
    doc = await categories_col.find_one({"_id": oid})
    doc["id"] = str(doc.pop("_id"))
    return doc

async def delete_category(category_id: str):
    oid = ObjectId(category_id)
    await categories_col.delete_one({"_id": oid})
    return {"message": "Deleted"}