# app/admin/utils.py

from bson import ObjectId
from datetime import datetime
from fastapi import HTTPException, status

def parse_object_id(id_str: str) -> ObjectId:
    try:
        return ObjectId(id_str)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid ID format")

def format_user(user: dict) -> dict:
    user["id"] = str(user["_id"])
    user.pop("_id", None)
    user.pop("hashed_password", None)
    return user

def format_product(product: dict) -> dict:
    product["id"] = str(product["_id"])
    product.pop("_id", None)
    if product.get("owner_id"):
        product["owner_id"] = str(product["owner_id"])
    product["company_id"] = str(product["company_id"])
    product["category_id"] = str(product["category_id"])
    return product
