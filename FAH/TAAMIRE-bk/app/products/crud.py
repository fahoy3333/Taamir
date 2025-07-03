from bson import ObjectId
from datetime import datetime
from fastapi import HTTPException

from app.database import products_col, companies_col, categories_col
from app.models import ProductUpdate

async def get_product_by_id(product_id: str):
    try:
        oid = ObjectId(product_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product ID")

    product = await products_col.find_one({"_id": oid})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

def serialize_mongo_document(doc: dict, extra_ids: list = []) -> dict:
    doc["id"] = str(doc["_id"])
    doc.pop("_id", None)
    for field in extra_ids:
        if field in doc and isinstance(doc[field], ObjectId):
            doc[field] = str(doc[field])
    return doc



async def update_product_by_id(product_id: str, updates: ProductUpdate, current_user: dict):
    product = await get_product_by_id(product_id)

    if current_user["role"] == "contractor" and product.get("owner_id") != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized to update this product")
    if current_user["role"] not in ["contractor", "admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = updates.dict(exclude_unset=True)

    if "company_id" in update_data:
        try:
            company_oid = ObjectId(update_data["company_id"])
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid company_id format")
        company = await companies_col.find_one({"_id": company_oid})
        if not company:
            raise HTTPException(status_code=404, detail="Company not found")
        update_data["company_id"] = company_oid

    if "category_id" in update_data:
        try:
            category_oid = ObjectId(update_data["category_id"])
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid category_id format")
        category = await categories_col.find_one({"_id": category_oid})
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
        update_data["category_id"] = category_oid

    update_data["updated_at"] = datetime.utcnow()
    await products_col.update_one({"_id": product["_id"]}, {"$set": update_data})

    updated = await products_col.find_one({"_id": product["_id"]})
    updated["id"] = str(updated["_id"])
    updated.pop("_id", None)
    updated.pop("owner_id", None)
    return serialize_mongo_document(updated, ["category_id", "company_id", "owner_id"])


async def delete_product_by_id(product_id: str, current_user: dict):
    product = await get_product_by_id(product_id)

    if current_user["role"] == "contractor" and product.get("owner_id") != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Not authorized to delete this product")
    if current_user["role"] not in ["contractor", "admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    await products_col.delete_one({"_id": product["_id"]})
    return {"message": "Product deleted"}

async def update_product_logic(product_id: str, updates: ProductUpdate, current_user: dict):
    return await update_product_by_id(product_id, updates, current_user)

async def delete_product_logic(product_id: str, current_user: dict):
    return await delete_product_by_id(product_id, current_user)
