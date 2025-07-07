from pymongo import MongoClient
from datetime import datetime
from passlib.context import CryptContext
from bson import ObjectId

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

DEFAULT_LANG = "fr"  # "fr" pour français, "ar" pour arabe

def main(selected_lang=None):
    print("🔄 Initialisation de la base de données TAAMIR...")

    client = MongoClient("mongodb://localhost:27017/")
    db = client["Taamire-db"]

    for coll in ["users", "orders", "categories", "products", "companies"]:
        db[coll].drop()
        print(f"🧹 Collection '{coll}' supprimée.")

    # Add default admin user
    admin_user = {
        "_id": ObjectId(),
        "phone_number": "9999",
        "name": "Super Admin",
        "role": "admin",  # ✅ Default admin role
        "status": "approved",
        "hashed_password": pwd_context.hash("admin123"),
        "created_at": datetime.utcnow(),
    }
    db.users.insert_one(admin_user)
    print("✅ Super admin user ajouté.")

    # Add roles to the database
    roles = ["user", "company", "subadmin", "admin", "owner"]  # ✅ Include 'owner' role
    print(f"✅ Roles disponibles : {', '.join(roles)}")

    categories = [
        {"name_fr": "Fer à Béton", "name_ar": "حديد البناء", "icon": "ferAcier.jpg"},
        {"name_fr": "Ciment", "name_ar": "السيمون", "icon": "ciment.jpg"},
        {"name_fr": "Brique Rouge", "name_ar": "الطوب الحمّر", "icon": "briqueRouge.jpg"},
        {"name_fr": "Poutrelle et Treillis", "name_ar": "الحدايد ديال السقف", "icon": "poutrelleTreillis.jpg"},
        {"name_fr": "Fil d'Attache", "name_ar": "السلك ديال الربط", "icon": "filAttache.jpg"},
        {"name_fr": "Bois et Madrier", "name_ar": "الخشب والمدرير", "icon": "boisMadrier.jpg"},
        {"name_fr": "Agrégats", "name_ar": "المواد الرملية والحجرية", "icon": "agreggats.jpg"},
        {"name_fr": "Bitume", "name_ar": "البيتوم", "icon": "bitume.jpg"},
        {"name_fr": "Isolation", "name_ar": "العزل", "icon": "isolation.jpg"},
        {"name_fr": "Ciment Colle", "name_ar": "السيمون اللي كيلصق", "icon": "cimentColle.jpg"},
    ]
    lang = selected_lang if selected_lang else DEFAULT_LANG
    for c in categories:
        c["_id"] = ObjectId()
        c["created_at"] = datetime.utcnow()
        c["name"] = c["name_ar"] if lang == "ar" else c["name_fr"]
    category_ids = db.categories.insert_many(categories).inserted_ids
    print("✅ Catégories insérées.")

    company_map = {
        0: ["Somasteel", "Sonasid", "Riva Industrie", "Universal Industrial Steel", "Univers Acier"],
        1: ["LafargeHolcim Maroc", "Ciment de l'Atlas"],
        2: ["Solabrique", "Orobrique", "Briqueterie Bati Chaouia"],
        3: ["Intersig", "Cimag", "Rivera Metal"],
        4: ["Sicotrem", "Service Acier"],
        5: ["Comarbois", "Robelbois", "Socoreg", "Big Wood", "Sodisbois"],
        6: ["Segra", "STJF"],
        7: ["Bitulife", "Afriflex"],
        8: ["ITAP"],
        9: ["Colle Tissir", "Tradicem", "Weber"]
    }

    companies = []
    for idx, names in company_map.items():
        for name in names:
            companies.append({
                "_id": ObjectId(),
                "name": name,
                "description": f"Entreprise pour {categories[idx]['name_fr']}",
                "category_id": categories[idx]["_id"],
                "created_at": datetime.utcnow()
            })
    company_ids = db.companies.insert_many(companies).inserted_ids
    print("✅ Entreprises insérées.")

    cat_name_to_id = {cat["name_fr"]: cat["_id"] for cat in categories}
    company_name_to_id = {comp["name"]: comp["_id"] for comp in companies}

    product_catalog = {
        "Fer à Béton": [
            {"name": "Fer 6", "price": 9.3},
            {"name": "Fer 8", "price": 9.124},
            {"name": "Fer 10", "price": 9.6},
            {"name": "Fer 12", "price": 9.8},
            {"name": "Fer 14", "price": 10.0},
            {"name": "Fer 16", "price": 10.3},
            {"name": "Fer 18", "price": 10.5},
            {"name": "Fer torsadé", "price": 9.7},
            {"name": "Fer rond", "price": 9.4},
            {"name": "Acier nervuré", "price": 9.8},
        ],
        "Ciment": [
            {"name": "CPJ 45", "price": 80.0},
            {"name": "CPJ 55", "price": 82.0},
            {"name": "Ciment 35 / Perfecto", "price": 78.0},
            {"name": "CEM I 52.5", "price": 85.0},
        ],
        "Brique Rouge": [
            {"name": "Brique 15x50", "price": 1.75},
            {"name": "Brique 20x50", "price": 2.8},
            {"name": "Brique creuse", "price": 2.2},
            {"name": "Brique pleine", "price": 2.5},
            {"name": "Hourdis", "price": 4.0},
        ],
        "Poutrelle et Treillis": [
            {"name": "Poutrelle PRS", "price": 180.0},
            {"name": "Poutrelle standard", "price": 170.0},
            {"name": "Poutrelle métallique", "price": 190.0},
            {"name": "Treillis soudé", "price": 160.0},
        ],
        "Fil d'Attache": [
            {"name": "Fil recuit", "price": 15.0},
            {"name": "Fil galvanisé", "price": 16.0},
            {"name": "Fil roulé", "price": 16.5},
            {"name": "Fil noir", "price": 14.5},
            {"name": "Clous 6mm", "price": 9.7},
        ],
        "Bois et Madrier": [
            {"name": "Madrier 5x10", "price": 32.0},
            {"name": "Madrier 8x23", "price": 50.0},
            {"name": "Bois brut", "price": 48.0},
            {"name": "Bois rouge", "price": 52.0},
            {"name": "Bois traité", "price": 55.0},
        ],
        "Agrégats": [
            {"name": "Sable Souiria", "price": 7800.0},
            {"name": "Sable Concassé", "price": 5300.0},
            {"name": "Gravette 25 m³", "price": 3500.0},
            {"name": "AG 10", "price": 5.0},
            {"name": "AG 15", "price": 5.5},
            {"name": "AG 20", "price": 6.3},
        ],
        "Bitume": [
            {"name": "Bitume 20kg", "price": 3000.0},
            {"name": "Bitume modifié", "price": 3200.0},
            {"name": "Emulsion", "price": 2900.0},
            {"name": "Étanchéité PY180", "price": 3100.0},
            {"name": "Membrane bitumineuse", "price": 3300.0},
        ],
        "Isolation": [
            {"name": "Panneaux isolants", "price": 140.0},
            {"name": "Laine de roche", "price": 180.0},
            {"name": "Mousse isolante", "price": 160.0},
        ],
        "Ciment Colle": [
            {"name": "Ciment colle gris", "price": 60.0},
            {"name": "Ciment colle blanc", "price": 65.0},
            {"name": "Tradicem colle", "price": 70.0},
            {"name": "Weber Gris", "price": 55.0},
            {"name": "Weber Blanc", "price": 65.0},
            {"name": "Colle PVC", "price": 95.0},
        ],
    }

    products = []
    for cat_name, product_list in product_catalog.items():
        for company in [c for c in companies if c["category_id"] == cat_name_to_id[cat_name]]:
            for product in product_list:
                products.append({
                    "_id": ObjectId(),
                    "name_fr": product["name"],
                    "name_ar": "ترجمة " + product["name"],
                    "description_fr": f"{product['name']} pour {cat_name}",
                    "description_ar": f"وصف {product['name']}",
                    "price": product["price"],
                    # Correction : stock doit être un entier pour être modifiable facilement
                    "stock": 0,
                    "category_id": cat_name_to_id[cat_name],
                    "company_id": company["_id"],
                    "created_at": datetime.utcnow()
                })
    db.products.insert_many(products)
    print("✅ Produits mis à jour avec les nouveaux prix et stock disponible.")

    # Technicians (plumbers and electricians with fake numbers)
    technicians = [
        {"_id": ObjectId(), "name": "Plombier Ahmed", "role": "plumber", "phone": "060000001"},
        {"_id": ObjectId(), "name": "Électricien Samir", "role": "electrician", "phone": "060000002"},
    ]
    db.technicians.insert_many(technicians)
    print("✅ Techniciens insérés.")

if __name__ == "__main__":
    # Pour choisir dynamiquement la langue, passez "ar" ou "fr" à main()
    main()
    main("fr")
    main("fr")
