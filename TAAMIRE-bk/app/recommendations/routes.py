from fastapi import APIRouter, HTTPException, Query
from bson import ObjectId
from app.database import products_col, companies_col, technicians_col, categories_col

router = APIRouter(tags=["Recommendations"])

@router.post("/")
async def get_recommendations(payload: dict):
    property_type = payload.get("property_type")
    needs = payload.get("needs", [])

    category_ids = []
    for need in needs:
        cat = await categories_col.find_one({
            "$or": [
                {"name_fr": {"$regex": need, "$options": "i"}},
                {"name_ar": {"$regex": need, "$options": "i"}}
            ]
        })
        if cat:
            category_ids.append(cat["_id"])

    if not category_ids:
        async for cat in categories_col.find().limit(3):
            category_ids.append(cat["_id"])

    products = []
    for cid in category_ids:
        cursor = products_col.find({"category_id": cid}).limit(3)
        async for prod in cursor:
            prod["id"] = str(prod["_id"])
            prod.pop("_id", None)
            products.append(prod)

    companies = []
    for cid in category_ids:
        cursor = companies_col.find({"category_id": cid}).limit(3)
        async for comp in cursor:
            comp["id"] = str(comp["_id"])
            comp.pop("_id", None)
            companies.append(comp)

    techs = []
    async for tech in technicians_col.find():
        tech["id"] = str(tech["_id"])
        tech.pop("_id", None)
        techs.append(tech)

    return {
        "property_type": property_type,
        "products": products,
        "companies": companies,
        "technicians": techs,
    }


@router.get("/")
async def recommend_get(type: str = Query(...), budget: float = Query(...)):
    try:
        b = float(budget)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid budget")

    products = []
    cursor = products_col.find({"price": {"$lte": b}}).limit(5)
    supplier_ids = set()
    async for prod in cursor:
        supplier_ids.add(prod["company_id"])
        prod["id"] = str(prod["_id"])
        prod.pop("_id", None)
        products.append(prod)

    companies = []
    if supplier_ids:
        ids = [ObjectId(cid) if isinstance(cid, str) else cid for cid in supplier_ids]
        cursor = companies_col.find({"_id": {"$in": ids}})
        async for comp in cursor:
            comp["id"] = str(comp["_id"])
            comp.pop("_id", None)
            companies.append(comp)

    techs = []
    async for tech in technicians_col.find().limit(5):
        tech["id"] = str(tech["_id"])
        tech.pop("_id", None)
        techs.append(tech)

    return {
        "type": type,
        "budget": b,
        "products": products,
        "companies": companies,
        "technicians": techs,
    }


@router.post("/recommendation")
async def simple_recommend(data: dict):
    """Return products and a tachrone suggestion based on budget."""
    try:
        budget = float(data.get("budget", 0))
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid budget")

    products = []
    cursor = products_col.find({"price": {"$lte": budget}}).limit(5)
    async for prod in cursor:
        prod["id"] = str(prod["_id"])
        prod.pop("_id", None)
        products.append(prod)

    tachrone = await technicians_col.find_one()
    if tachrone:
        tachrone["id"] = str(tachrone.pop("_id"))
    return {
        "recommended_products": products,
        "tachrone_company": tachrone or {},
    }
