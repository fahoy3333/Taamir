from app.database import users_col
from bson import ObjectId

async def get_user_by_id(user_id: str):
    return await users_col.find_one({"_id": ObjectId(user_id)})

async def get_user_by_phone(phone: str):
    return await users_col.find_one({"phone_number": phone})

async def update_user(user_id: str, updates: dict):
    return await users_col.update_one({"_id": ObjectId(user_id)}, {"$set": updates})
