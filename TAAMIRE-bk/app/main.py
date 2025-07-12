from fastapi import FastAPI, Request 
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging

# Routers
from app.auth.routes import router as auth_router
from app.admin.routes import router as admin_router
from app.products.routes import router as products_router
from app.categories.routes import router as categories_router  # ✅ Import the categories router
from app.companies.routes import public_router as public_companies_router  # ✅ Public companies route
from app.companies.routes import admin_router as admin_companies_router  # ✅ Admin companies route
from app.users.routes import users_router  # ✅ Import the users router
from app.technicians.routes import router as technicians_router
from app.recommendations.routes import router as recommendations_router
from app.developer.routes import router as developer_router
from app.tachrone.routes import router as tachrone_router
from app.supplier.routes import router as supplier_router
from app.orders.routes import router as orders_router  # Import the orders router
from app.users.routes import users_router as users_router  # ✅ Import the users router

# Database
from app.database import db

# Logger setup
logger = logging.getLogger("uvicorn")
logger.setLevel(logging.INFO)

# FastAPI app init
app = FastAPI(
    title="TAAMIRE API",
    version="1.0.0",
    description="API backend for managing construction materials, categories, companies, users, and orders.",
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://10.121.7.169:8081"],  # 🔧 Update for prod as needed
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request logging middleware
@app.middleware("http")
async def debug_request_body(request: Request, call_next):
    body = await request.body()
    print("📨 Raw incoming request body:", body.decode("utf-8", errors="replace"))
    response = await call_next(request)
    return response

# Health check endpoint
@app.get("/health-check")
async def health_check():
    return {"status": "ok", "message": "Backend is running"}

# ✅ Routers (without duplicate prefix)
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
logger.info("✅ Auth router loaded at /auth")

app.include_router(admin_router, prefix="/admin", tags=["Admin Panel"])
logger.info("✅ Admin router loaded at /admin")

app.include_router(users_router, prefix="/users", tags=["Users"])
logger.info("✅ Users router loaded at /users")

app.include_router(products_router, prefix="/products", tags=["Products"])
logger.info("✅ Products router loaded at /products")

app.include_router(categories_router, prefix="/categories", tags=["Categories"])  # ✅ Include the categories router
logger.info("✅ Categories router loaded at /categories")

# ✅ Public companies route
app.include_router(public_companies_router, prefix="/companies", tags=["Public Companies"])
logger.info("✅ Public Companies router loaded at /companies")

# ✅ Admin companies route
app.include_router(admin_companies_router, prefix="/admin/companies", tags=["Admin Companies"])
logger.info("✅ Admin Companies router loaded at /admin/companies")

""" # ✅ Include the users router
app.include_router(users_router, prefix="/admin/users", tags=["Admin Users"])  # ✅ Include the users router
logger.info("✅ Users router loaded at /admin/users") """

# ✅ Include the orders router
app.include_router(orders_router, prefix="/admin/orders", tags=["Orders"])
logger.info("✅ Orders router loaded at /admin/orders")

# Technicians
app.include_router(technicians_router, prefix="/technicians", tags=["Technicians"])
logger.info("✅ Technicians router loaded at /technicians")

# Recommendations
app.include_router(recommendations_router, prefix="/recommendations", tags=["Recommendations"])
logger.info("✅ Recommendations router loaded at /recommendations")

# Role-based routers
app.include_router(developer_router)
logger.info("✅ Developer router loaded")

app.include_router(tachrone_router)
logger.info("✅ Tachrone router loaded")

app.include_router(supplier_router)
logger.info("✅ Supplier router loaded")

# MongoDB connection check
@app.on_event("startup")
async def connect_to_mongodb():
    try:
        await db.command("ping")
        logger.info("✅ MongoDB connected successfully.")
    except Exception as e:
        logger.critical(f"❌ MongoDB connection failed: {e}")
        raise SystemExit("Could not connect to MongoDB. Check your URI in .env.")
