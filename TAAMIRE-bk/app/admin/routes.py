from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime
import logging
import subprocess
from passlib.context import CryptContext
from app.database import users_col, companies_col, categories_col, products_col, db
from app.models import (
    UserUpdate, UserCreate,
    ProductCreate, ProductUpdate,
    CategoryCreate, CategoryUpdate,
    CompanyCreate, CompanyUpdate,
    UserStatus,
)
from app.deps import admin_required
from app.utils.security import get_password_hash

router = APIRouter(tags=["Admin"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
logger = logging.getLogger(__name__)

# ================= SERIALIZE OBJECTID =================
def serialize_objectid(document):
    if isinstance(document, dict):
        for key, value in document.items():
            if isinstance(value, ObjectId):
                document[key] = str(value)  # Convert ObjectId to string
            elif isinstance(value, list):
                for item in value:
                    serialize_objectid(item)
            elif isinstance(value, dict):
                serialize_objectid(value)
    return document

# ================= USERS =================
@router.get("/users/check-admin")
async def check_if_admin():
    """
    Vérifie si un administrateur existe.
    """
    admin_user = await users_col.find_one({"phone_number": "9999", "role": "admin"})
    if not admin_user:
        logger.warning("Aucun utilisateur admin trouvé dans la base de données. Création d'un administrateur par défaut.")
        default_admin = {
            "phone_number": "9999",
            "name": "Super Admin",
            "role": "admin",
            "status": UserStatus.approved.value,
            "hashed_password": get_password_hash("admin123"),
            "created_at": datetime.utcnow()
        }
        await users_col.insert_one(default_admin)
        return {"message": "Super admin created successfully."}
    return {"message": "Super admin exists."}

@router.get("/users")
async def get_all_approved_users(_: dict = Depends(admin_required)):
    """
    Récupère tous les utilisateurs approuvés.
    """
    users = await users_col.find({"status": "approved"}).to_list(None)
    users = [serialize_objectid(user) for user in users]  # Serialize ObjectId
    return {"users": users}

@router.get("/users/pending-approval")
async def get_pending_users(_: dict = Depends(admin_required)):
    """
    Fetch all pending users with optimized query.
    """
    users = await users_col.find({"status": "pending"}, {"_id": 1, "name": 1, "phone_number": 1}).to_list(None)
    users = [serialize_objectid(user) for user in users]  # Serialize ObjectId
    return {"users": users}

@router.post("/users/{user_id}/approve")
async def approve_user(user_id: str, _: dict = Depends(admin_required)):
    """
    Approuve un utilisateur en attente.
    """
    try:
        oid = ObjectId(user_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid user ID")
    result = await users_col.update_one({"_id": oid}, {"$set": {"status": "approved"}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found or already approved")
    return {"message": "User approved"}

# ================= PRODUCTS =================
@router.get("/products")
async def get_products(_: dict = Depends(admin_required)):
    """
    Fetch all products.
    """
    products = await products_col.find().to_list(None)
    products = [serialize_objectid(product) for product in products]  # Serialize ObjectId
    return {"products": products}

@router.post("/products")
async def create_product(product: ProductCreate, _: dict = Depends(admin_required)):
    product_data = product.dict()
    product_data["created_at"] = datetime.utcnow()
    result = await products_col.insert_one(product_data)
    product_data["id"] = str(result.inserted_id)
    product_data.pop("_id", None)
    return product_data

@router.put("/products/{product_id}")
async def update_product(product_id: str, product: ProductUpdate, _: dict = Depends(admin_required)):
    """Update a product by ID."""
    try:
        oid = ObjectId(product_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product ID")

    update_data = product.dict(exclude_unset=True)
    update_data.pop("_id", None)
    update_data.pop("id", None)

    # S'assurer que les champs price et stock sont bien mis à jour si présents
    if "price" in update_data:
        try:
            update_data["price"] = float(update_data["price"])
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid price value")
    if "stock" in update_data:
        try:
            update_data["stock"] = int(update_data["stock"])
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid stock value")

    logger.info(f"Update product {product_id} with data: {update_data}")

    result = await products_col.update_one({"_id": oid}, {"$set": update_data})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Product not found or no changes made")

    updated = await products_col.find_one({"_id": oid})
    updated["id"] = str(updated.pop("_id"))
    return updated

@router.delete("/products/{product_id}")
async def delete_product(product_id: str, _: dict = Depends(admin_required)):
    """Delete a product by ID."""
    try:
        oid = ObjectId(product_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product ID")

    result = await products_col.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")

    return {"message": "Product deleted"}

# ================= CATEGORIES =================
@router.get("/categories")
async def get_categories(_: dict = Depends(admin_required)):
    """
    Fetch all categories.
    """
    categories = await categories_col.find().to_list(None)
    # S'assurer que chaque catégorie a bien un champ 'name'
    for category in categories:
        if "name" not in category:
            # Essayez de récupérer le nom en français ou en arabe si 'name' absent
            category["name"] = category.get("name_fr") or category.get("name_ar") or ""
    categories = [serialize_objectid(category) for category in categories]  # Serialize ObjectId
    return {"categories": categories}

@router.get("/categories/full")
async def get_categories_with_details(_: dict = Depends(admin_required)):
    categories = []
    async for category in categories_col.find():
        category_id = category["_id"]
        products = await products_col.find({"category_id": category_id}).to_list(None)
        companies = await companies_col.find({"category_id": category_id}).to_list(None)
        
        for product in products:
            product["id"] = str(product["_id"])
            product.pop("_id", None)
        for company in companies:
            company["id"] = str(company["_id"])
            company.pop("_id", None)

        category["products"] = products
        category["companies"] = companies
        category["id"] = str(category["_id"])
        category.pop("_id", None)
        categories.append(category)

    categories = [serialize_objectid(category) for category in categories]  # Serialize ObjectId
    return {"categories": categories}

@router.post("/categories")
async def create_category(category: CategoryCreate, _: dict = Depends(admin_required)):
    """Create a new category."""
    existing = await categories_col.find_one({"name": category.name})
    if existing:
        raise HTTPException(status_code=409, detail="Category already exists")

    doc = {"name": category.name, "created_at": datetime.utcnow()}
    result = await categories_col.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    doc.pop("_id", None)
    return doc

@router.put("/categories/{category_id}")
async def update_category(category_id: str, updates: dict, _: dict = Depends(admin_required)):
    """Update a category by ID."""
    try:
        oid = ObjectId(category_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid category ID")

    # Nettoyer les champs pour éviter d'écraser _id ou id
    updates.pop("_id", None)
    updates.pop("id", None)

    # Mettre à jour la catégorie dans la base
    result = await categories_col.update_one({"_id": oid}, {"$set": updates})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Category not found or no changes made")

    # Récupérer la catégorie mise à jour
    updated = await categories_col.find_one({"_id": oid})
    updated["id"] = str(updated.pop("_id"))
    return updated

@router.delete("/categories/{category_id}")
async def delete_category(category_id: str, _: dict = Depends(admin_required)):
    """Delete a category (admin can delete even if it contains products)."""
    try:
        oid = ObjectId(category_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid category ID")

    result = await categories_col.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")

    return {"message": "Category deleted successfully"}

# ================= COMPANIES =================
@router.get("/companies")
async def get_all_companies(_: dict = Depends(admin_required)):
    companies = await companies_col.find().to_list(None)
    companies = [serialize_objectid(company) for company in companies]  # Serialize ObjectId
    return {"companies": companies}

@router.post("/companies")
async def create_company(company: CompanyCreate, _: dict = Depends(admin_required)):
    company_data = company.dict()
    company_data["created_at"] = datetime.utcnow()
    result = await companies_col.insert_one(company_data)
    company_data["id"] = str(result.inserted_id)
    company_data.pop("_id", None)
    return company_data

# ================= RESET DATA =================
@router.post("/admin/reset-data")
async def reset_data():
    """
    Réinitialise les données en exécutant le script seed_data.py.
    """
    try:
        result = subprocess.run(
            ["python", "seed_data.py"],  # Exécute le script seed_data.py
            capture_output=True,
            text=True,
            check=True
        )
        return {"message": "Données réinitialisées avec succès.", "output": result.stdout}
    except subprocess.CalledProcessError as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la réinitialisation des données : {e.stderr}")

@router.delete("/admin/delete-all")
async def delete_all_data():
    """
    Supprime toutes les données des collections MongoDB.
    """
    try:
        collections = ["users", "categories", "companies", "products", "orders"]
        for collection in collections:
            await db[collection].delete_many({}) 
        return {"message": "Toutes les données ont été supprimées avec succès."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la suppression des données : {str(e)}")

