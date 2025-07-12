from fastapi import APIRouter, Depends
from bson import ObjectId
from datetime import datetime
from app.database import products_col, users_col
from app.deps import get_current_user

router = APIRouter(prefix="/supplier", tags=["Supplier"])

@router.post("/products")
async def add_product(product: dict, current_user: dict = Depends(get_current_user)):
    product["supplier_id"] = current_user["_id"]
    product["created_at"] = datetime.utcnow()
    result = await products_col.insert_one(product)
    return {"id": str(result.inserted_id)}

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
