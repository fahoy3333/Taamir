from fastapi import APIRouter, HTTPException, Depends
from app.deps import admin_required

router = APIRouter()

@router.get("/test-endpoint")
async def test_endpoint(current_user: dict = Depends(admin_required)):
    """
    Endpoint de test pour vérifier les privilèges administrateurs.
    """
    return {"message": "Admin test endpoint is working", "user": current_user}

@router.get("/health-check")
async def health_check():
    """
    Vérifie si le routeur de test est actif.
    """
    return {"status": "ok", "message": "Admin test routes are active"}
