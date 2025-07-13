from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime
from app.database import products_col, orders_col, users_col
from app.models import OrderCreate
from app.deps import get_current_user

router = APIRouter(tags=["Developer"])

@router.get("/products")
async def list_products():
    products = []
    async for prod in products_col.find():
        prod["id"] = str(prod.pop("_id"))
        products.append(prod)
    return products

@router.post("/quotation")
async def create_quotation(data: dict, current_user: dict = Depends(get_current_user)):
    return {"message": "Devis créé", "data": data}

@router.post("/orders")
async def create_order(order: OrderCreate, current_user: dict = Depends(get_current_user)):
    doc = order.dict()
    doc["user_id"] = current_user["_id"]
    doc["created_at"] = datetime.utcnow()
    result = await orders_col.insert_one(doc)
    return {"id": str(result.inserted_id)}

@router.post("/payments")
async def record_payment(data: dict, current_user: dict = Depends(get_current_user)):
    return {"message": "Paiement enregistré"}

@router.get("/progress/{user_id}")
async def get_progress(user_id: str):
    return {"user_id": user_id, "progress": []}

@router.put("/profile/developer")
async def update_developer_profile(updates: dict, current_user: dict = Depends(get_current_user)):
    await users_col.update_one({"_id": current_user["_id"]}, {"$set": updates})
    user = await users_col.find_one({"_id": current_user["_id"]})
    user["id"] = str(user.pop("_id"))
    user.pop("hashed_password", None)
    return user
