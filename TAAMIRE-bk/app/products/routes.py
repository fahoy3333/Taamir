from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime

from app.database import products_col, companies_col, categories_col
from app.models import ProductCreate, ProductResponse
from app.deps import get_current_user

router = APIRouter(tags=["Products"])


@router.get("/", response_model=list[dict])  # ✅ Adjust response model to allow dynamic fields
async def get_products(category_id: str = None, company_id: str = None):
    query = {}
    if category_id:
        try:
            query["category_id"] = ObjectId(category_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid category ID")

    if company_id:
        try:
            query["company_id"] = ObjectId(company_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid company ID")

    products = []
    cursor = products_col.find(query)
    async for product in cursor:
        products.append({
            "id": str(product["_id"]),
            "name": product.get("name") or product.get("name_fr") or product.get("name_ar") or "",
            "description": product.get("description") or product.get("description_fr") or product.get("description_ar") or "",
            "price": product["price"],
            "stock": "Disponible",  # ✅ Return "Disponible" as a string
            "category_id": str(product["category_id"]),
            "company_id": str(product["company_id"]),
            "created_at": product["created_at"],
            "updated_at": product.get("updated_at"),
        })

    return products


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: str):
    try:
        oid = ObjectId(product_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid product ID")

    product = await products_col.find_one({"_id": oid})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    product["id"] = str(product.pop("_id"))
    product["category_id"] = str(product["category_id"])
    product["company_id"] = str(product["company_id"])
    product["name"] = product.get("name") or product.get("name_fr") or product.get("name_ar") or ""
    product["description"] = product.get("description") or product.get("description_fr") or product.get("description_ar") or ""
    product.pop("owner_id", None)
    return product


@router.post("/", response_model=ProductResponse)
async def create_product(product: ProductCreate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] not in ["admin", "contractor"]:
        raise HTTPException(status_code=403, detail="Unauthorized")

    try:
        category_id = ObjectId(product.category_id)
        company_id = ObjectId(product.company_id)

        category = await categories_col.find_one({"_id": category_id})
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")

        company = await companies_col.find_one({"_id": company_id})
        if not company:
            raise HTTPException(status_code=404, detail="Company not found")

        product_doc = {
            "name": product.name,
            "description": product.description,
            "price": product.price,
            "stock": product.stock or 0,
            "category_id": category_id,
            "company_id": company_id,
            "created_at": datetime.utcnow(),
        }

        result = await products_col.insert_one(product_doc)
        created_product = await products_col.find_one({"_id": result.inserted_id})
        return {
            "id": str(created_product["_id"]),
            "name": created_product["name"],
            "description": created_product["description"],
            "price": created_product["price"],
            "stock": created_product["stock"],
            "category_id": str(created_product["category_id"]),
            "company_id": str(created_product["company_id"]),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error creating product")


@router.put("/{product_id}")
async def update_product(product_id: str, updates: dict, current_user: dict = Depends(get_current_user)):
    """
    Admin-only: Update a product by ID.
    """
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Only admin can update products")

    try:
        oid = ObjectId(product_id)  # ✅ Convert product_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product ID")

    result = await products_col.update_one({"_id": oid}, {"$set": updates})
    if result.modified_count == 0:  # ✅ Check if the product was actually updated
        raise HTTPException(status_code=404, detail="Product not found or no changes made")

    updated = await products_col.find_one({"_id": oid})
    updated["id"] = str(updated["_id"])
    return serialize_mongo_document(updated, ["category_id", "company_id", "owner_id"])


@router.delete("/{product_id}")
async def delete_product(product_id: str, current_user: dict = Depends(get_current_user)):
    """
    Admin-only: Delete a product by ID.
    """
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Only admin can delete products")

    try:
        oid = ObjectId(product_id)  # ✅ Convert product_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product ID")

    result = await products_col.delete_one({"_id": oid})

    if result.deleted_count == 0:  # ✅ Check if the product was actually deleted
        raise HTTPException(status_code=404, detail="Product not found")

    return {"message": "Product deleted"}


@router.get("/by-company-and-category", response_model=list[dict])  # ✅ Adjust response model
async def get_products_by_company_and_category(company_id: str, category_id: str):
    """
    Fetch products by company ID and category ID.
    """
    try:
        company_oid = ObjectId(company_id)
        category_oid = ObjectId(category_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail="Invalid company or category ID")

    try:
        products = []
        cursor = products_col.find({"company_id": company_oid, "category_id": category_oid})
        async for product in cursor:
            products.append({
                "id": str(product["_id"]),
                "name": product.get("name_fr") or product.get("name_ar") or product.get("name", ""),
                "description": product.get("description_fr") or product.get("description_ar") or product.get("description", ""),
                "price": product["price"],
                "stock": "Disponible",  # ✅ Return "Disponible" as a string
                "category_id": str(product["category_id"]),
                "company_id": str(product["company_id"]),
                "created_at": product["created_at"],
                "updated_at": product.get("updated_at"),
            })

        return products
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error fetching products")


@router.get("/catalogue/{supplier_id}")
async def get_supplier_catalogue(supplier_id: str):
    """Return all products for a given supplier."""
    try:
        supplier_oid = ObjectId(supplier_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid supplier ID")

    products = []
    cursor = products_col.find({"company_id": supplier_oid})
    async for product in cursor:
        product["id"] = str(product["_id"])
        product.pop("_id", None)
        if isinstance(product.get("category_id"), ObjectId):
            product["category_id"] = str(product["category_id"])
        product["company_id"] = str(product["company_id"])
        products.append(product)

    return {"supplier_id": supplier_id, "products": products}

def serialize_mongo_document(doc: dict, extra_ids: list = []) -> dict:
    doc["id"] = str(doc["_id"])
    doc.pop("_id", None)
    for field in extra_ids:
        if field in doc and isinstance(doc[field], ObjectId):
            doc[field] = str(doc[field])
    return doc
