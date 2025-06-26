from fastapi import APIRouter, HTTPException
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
