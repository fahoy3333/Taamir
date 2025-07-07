from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from bson import ObjectId

from app.config import settings
from app.database import users_col
from app.utils.security import verify_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    """
    Récupère l'utilisateur actuel à partir du token JWT.
    """
    try:
        print(f"✅ Token reçu : {token}")  # Debugging log
        payload = verify_token(token)  # Vérifie et décode le token JWT
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token payload")

        user = await users_col.find_one({"_id": ObjectId(user_id)})
        if not user:
            print(f"❌ Utilisateur introuvable pour l'ID : {user_id}")  # Debugging log
            raise HTTPException(status_code=404, detail="User not found")

        return user
    except JWTError as e:
        print(f"❌ Erreur JWT : {str(e)}")  # Debugging log
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

async def get_current_admin_user(current_user=Depends(get_current_user)):
    """
    Vérifie si l'utilisateur actuel est un administrateur.
    """
    if current_user.get("role") != "admin":
        print(f"⚠️ Accès refusé : rôle actuel = {current_user.get('role')}")  # Debugging log
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )
    return current_user

async def admin_required(current_user: dict = Depends(get_current_user)):
    """
    Vérifie si l'utilisateur est un administrateur ou un sous-administrateur.
    """
    if current_user.get("role") not in ["admin", "subadmin"]:
        raise HTTPException(
            status_code=403,
            detail="Vous devez être administrateur ou sous-administrateur pour accéder à cette ressource.",
        )
    return current_user
