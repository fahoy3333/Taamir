from fastapi import APIRouter, Depends
from bson import ObjectId
from datetime import datetime
from app.database import products_col, users_col, categories_col
from app.deps import get_current_user

router = APIRouter(prefix="/supplier", tags=["Supplier"])

@router.post("/products")
async def add_product(product: dict, current_user: dict = Depends(get_current_user)):
    product["supplier_id"] = current_user["_id"]
    product["created_at"] = datetime.utcnow()
    result = await products_col.insert_one(product)
    return {"id": str(result.inserted_id)}


@router.post("/products/smart-classify")
async def smart_classify(product: dict, current_user: dict = Depends(get_current_user)):
    """Create product and guess its category based on name/description."""
    text = f"{product.get('name', '')} {product.get('description', '')}".lower()
    mapping = {
        "plomb": "Plomberie",
        "électric": "Électricité",
        "carrel": "Carrelage",
    }
    category_name = None
    for key, val in mapping.items():
        if key in text:
            category_name = val
            break
    if not category_name:
        category_name = "Autre"

    category = await categories_col.find_one({"name_fr": {"$regex": category_name, "$options": "i"}})
    if not category:
        cat_doc = {"name_fr": category_name, "name_ar": category_name, "created_at": datetime.utcnow()}
        result_cat = await categories_col.insert_one(cat_doc)
        category_id = result_cat.inserted_id
    else:
        category_id = category["_id"]

    product["category_id"] = category_id
    product["supplier_id"] = current_user["_id"]
    product["company_id"] = current_user["_id"]
    product["created_at"] = datetime.utcnow()
    result = await products_col.insert_one(product)
    return {"id": str(result.inserted_id), "category_id": str(category_id)}

@router.put("/products/{product_id}")
async def update_product(product_id: str, updates: dict, current_user: dict = Depends(get_current_user)):
    oid = ObjectId(product_id)
    await products_col.update_one({"_id": oid}, {"$set": updates})
    prod = await products_col.find_one({"_id": oid})
    prod["id"] = str(prod.pop("_id"))
    return prod

@router.delete("/products/{product_id}")
async def delete_product(product_id: str, current_user: dict = Depends(get_current_user)):
    oid = ObjectId(product_id)
    await products_col.delete_one({"_id": oid})
    return {"message": "Produit supprimé"}

@router.get("/catalogue/{supplier_id}")
async def get_catalogue(supplier_id: str):
    return {"supplier_id": supplier_id, "catalogue": "pdf"}

@router.put("/profile/supplier")
async def update_profile(updates: dict, current_user: dict = Depends(get_current_user)):
    await users_col.update_one({"_id": current_user["_id"]}, {"$set": updates})
    user = await users_col.find_one({"_id": current_user["_id"]})
    user["id"] = str(user.pop("_id"))
    user.pop("hashed_password", None)
    return user
