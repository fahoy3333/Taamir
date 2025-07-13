from fastapi import APIRouter, Depends
from app.deps import get_current_user
from app.database import users_col, tachrone_work_col
from datetime import datetime

router = APIRouter(prefix="/tachrone", tags=["Tachrone"])

@router.get("/clients/assigned")
async def assigned_clients(current_user: dict = Depends(get_current_user)):
    return {"clients": []}

@router.post("/progress/update")
async def update_progress(data: dict, current_user: dict = Depends(get_current_user)):
    return {"message": "Progression mise à jour"}


@router.post("/update-work")
async def update_work(data: dict, current_user: dict = Depends(get_current_user)):
    """Save work progress for a project."""
    doc = data.copy()
    doc["tachrone_id"] = current_user["_id"]
    doc["updated_at"] = datetime.utcnow()
    result = await tachrone_work_col.insert_one(doc)
    return {"id": str(result.inserted_id)}

@router.get("/payments/client/{client_id}")
async def client_payments(client_id: str, current_user: dict = Depends(get_current_user)):
    return {"client_id": client_id, "payments": []}

@router.put("/profile/tachrone")
async def update_profile(updates: dict, current_user: dict = Depends(get_current_user)):
    await users_col.update_one({"_id": current_user["_id"]}, {"$set": updates})
    user = await users_col.find_one({"_id": current_user["_id"]})
    user["id"] = str(user.pop("_id"))
    user.pop("hashed_password", None)
    return user
