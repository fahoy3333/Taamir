from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from app.database import technicians_col
from app.deps import admin_required

router = APIRouter(tags=["Technicians"])

@router.get("/")
async def list_technicians():
    techs = []
    async for tech in technicians_col.find():
        tech["id"] = str(tech["_id"])
        tech.pop("_id", None)
        techs.append(tech)
    return techs

@router.put("/{tech_id}", dependencies=[Depends(admin_required)])
async def update_technician(tech_id: str, data: dict):
    try:
        oid = ObjectId(tech_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid technician ID")
    await technicians_col.update_one({"_id": oid}, {"$set": data})
    doc = await technicians_col.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Technician not found")
    doc["id"] = str(doc["_id"])
    doc.pop("_id", None)
    return doc
