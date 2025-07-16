from app.database import users_col, projects_col
from bson import ObjectId
from fastapi import HTTPException

async def get_user_by_id(user_id: str):
    return await users_col.find_one({"_id": ObjectId(user_id)})

async def get_user_by_phone(phone: str):
    return await users_col.find_one({"phone_number": phone})

async def update_user(user_id: str, updates: dict):
    return await users_col.update_one({"_id": ObjectId(user_id)}, {"$set": updates})

async def get_projects_by_user(user_id: str):
    try:
        cursor = projects_col.find({"client_user_id": ObjectId(user_id)})
        projects = []
        async for doc in cursor:
            doc["id"] = str(doc["_id"])
            doc["company_user_id"] = str(doc["company_user_id"])
            doc["client_user_id"] = str(doc["client_user_id"])
            projects.append(doc)
        return projects
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch projects: {str(e)}")

