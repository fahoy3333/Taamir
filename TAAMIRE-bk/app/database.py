# database.py

from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

# Connect to MongoDB
client = AsyncIOMotorClient(settings.MONGO_URI)

# Use the correct database name
db = client[settings.DB_NAME]

# Collections
users_col = db.users
chat_messages_col = db.chat_messages
categories_col = db.categories
products_col = db.products
verification_codes_col = db.verification_codes  # Collection pour stocker les OTP
companies_col = db.companies  # Collection pour stocker les entreprises
orders_col = db.orders  # Collection pour stocker les commandes
technicians_col = db.technicians  # Collection pour stocker les techniciens
projects_col = db.projects  # Collection pour stocker les projets
