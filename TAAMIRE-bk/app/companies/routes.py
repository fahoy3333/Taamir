from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime

from app.database import companies_col, products_col
from app.models import CompanyCreate, CompanyUpdate, CompanyResponse
from app.deps import get_current_user

# ✅ Public router
public_router = APIRouter(tags=["Public Companies"])

@public_router.get("/category/{category_id}", response_model=list[CompanyResponse])
async def get_companies_by_category(category_id: str):
    """
    Fetch companies by category ID (public access).
    """
    try:
        oid = ObjectId(category_id)  # Convert category_id to ObjectId
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid category ID")

    companies = []
    cursor = companies_col.find({"category_id": oid})  # Query companies by category_id
    async for company in cursor:
        companies.append({
            "id": str(company["_id"]),
            "name": company.get("name"),
            "description": company.get("description"),
        })

    if not companies:
        raise HTTPException(status_code=404, detail="No companies found for this category")

    return companies

# ✅ Admin router
admin_router = APIRouter(tags=["Companies"])

@admin_router.post("/", response_model=CompanyResponse)
async def create_company(company: CompanyCreate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] not in ["contractor", "admin"]:
        raise HTTPException(status_code=403, detail="Unauthorized")

    if current_user["role"] == "contractor":
        existing = await companies_col.find_one({"owner_id": current_user["_id"]})
        if existing:
            raise HTTPException(status_code=400, detail="Contractor already has a company")

    doc = {
        "name": company.name,
        "description": company.description,
        "owner_id": current_user["_id"] if current_user["role"] == "contractor" else None,
        "created_at": datetime.utcnow()
    }
    result = await companies_col.insert_one(doc)
    comp = await companies_col.find_one({"_id": result.inserted_id})
    comp["id"] = str(comp["_id"])
    comp.pop("_id", None)
    comp.pop("owner_id", None)
    return comp


@admin_router.put("/{company_id}", response_model=CompanyResponse)
async def update_company(company_id: str, updates: CompanyUpdate, current_user: dict = Depends(get_current_user)):
    try:
        oid = ObjectId(company_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid company ID")

    company = await companies_col.find_one({"_id": oid})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    if current_user["role"] == "contractor" and company.get("owner_id") != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Unauthorized")

    if current_user["role"] not in ["admin", "contractor"]:
        raise HTTPException(status_code=403, detail="Unauthorized")

    if updates.name:
        existing = await companies_col.find_one({"name": updates.name, "_id": {"$ne": oid}})
        if existing:
            raise HTTPException(status_code=409, detail="Company name already exists")

    await companies_col.update_one({"_id": oid}, {"$set": updates.dict(exclude_unset=True)})
    updated = await companies_col.find_one({"_id": oid})
    updated["id"] = str(updated["_id"])
    updated.pop("_id", None)
    updated.pop("owner_id", None)
    return updated


@admin_router.delete("/{company_id}")
async def delete_company(company_id: str, current_user: dict = Depends(get_current_user)):
    try:
        oid = ObjectId(company_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid company ID")

    company = await companies_col.find_one({"_id": oid})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    if current_user["role"] == "contractor" and company.get("owner_id") != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Unauthorized")

    if current_user["role"] not in ["admin", "contractor"]:
        raise HTTPException(status_code=403, detail="Unauthorized")

    prod = await products_col.find_one({"company_id": oid})
    if prod:
        raise HTTPException(status_code=400, detail="Company has products")

    await companies_col.delete_one({"_id": oid})
    return {"message": "Company deleted"}
