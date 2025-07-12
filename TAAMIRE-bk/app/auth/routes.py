from fastapi import APIRouter, Depends, HTTPException, status, Body
from fastapi.security import OAuth2PasswordBearer
from datetime import datetime, timedelta
from passlib.context import CryptContext
from bson import ObjectId
import logging
from typing import Optional
from phonenumbers import parse, format_number, PhoneNumberFormat, NumberParseException
from jose import JWTError
import traceback
from pydantic import BaseModel, Field, model_validator

from app.models import LoginRequest, UserStatus, PasswordResetRequest
from app.database import users_col
from app.config import settings
from app.utils.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.deps import get_current_user

router = APIRouter(tags=["Auth"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
logger = logging.getLogger(__name__)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")

@router.post("/register")
async def register_user(user_data: dict = Body(...)):
    print("📥 Incoming user data:", user_data)

    try:
        # Validate role and set default role
        allowed_roles = [
            "user",
            "company",
            "subadmin",
            "admin",
            "owner",
            "developpeur",
            "tachrone",
            "fournisseur",
        ]
        role = user_data.get("role", "user")
        if role not in allowed_roles:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid role. Allowed roles are: {', '.join(allowed_roles)}"
            )

        # 🔒 BLOCK direct public admin registration
        if user_data.get("role") == "admin":
            raise HTTPException(status_code=403, detail="Cannot register new admin users.")

        # ✅ Normalize phone number
        try:
            parsed_number = parse(user_data.get("phone_number"), "MA")
            normalized = format_number(parsed_number, PhoneNumberFormat.E164)
            user_data["phone_number"] = normalized
        except NumberParseException:
            raise HTTPException(status_code=400, detail="Invalid phone number format")

        # 🔁 Prevent duplicate phone numbers
        existing_user = await users_col.find_one({"phone_number": user_data["phone_number"]})
        if existing_user:
            raise HTTPException(status_code=400, detail="Phone number already registered")

        # ✅ Require at least one name
        name_ar = user_data.get("name_ar", "").strip()
        name_fr = user_data.get("name_fr", "").strip()
        if not name_ar and not name_fr:
            raise HTTPException(status_code=400, detail="Name is required in at least one language")

        # ✅ Require password
        if not user_data.get("password"):
            raise HTTPException(status_code=400, detail="Password is required")

        # 🔐 Hash password
        user_data["hashed_password"] = get_password_hash(user_data.pop("password"))
        user_data.update({
            "role": role,
            "status": UserStatus.pending.value,
            "created_at": datetime.utcnow(),
            "name_ar": name_ar,
            "name_fr": name_fr,
        })

        # ✅ Insert new user
        result = await users_col.insert_one(user_data)
        created_user = await users_col.find_one({"_id": result.inserted_id})
        created_user["id"] = str(created_user.pop("_id"))
        created_user.pop("hashed_password", None)

        return {"success": True, "user": created_user}

    except HTTPException as http_exc:
        raise http_exc  # 🔥 Don’t override intended HTTPExceptions

    except Exception as e:
        logger.error(f"Registration error: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail="Registration failed")


@router.put("/update/{user_id}")
async def update_user(user_id: str, updates: dict = Body(...)):
    """
    Update an existing user and synchronize with the database.
    """
    try:
        oid = ObjectId(user_id)  # ✅ Convert user_id to ObjectId
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user ID")

    # 🔁 Prevent duplicate phone numbers
    if "phone_number" in updates:
        existing_user = await users_col.find_one({
            "phone_number": updates["phone_number"],
            "_id": {"$ne": oid}
        })
        if existing_user:
            raise HTTPException(status_code=400, detail="Phone number already registered")

    # 🔐 Hash password if updated
    if "password" in updates:
        updates["hashed_password"] = get_password_hash(updates.pop("password"))

    updates["updated_at"] = datetime.utcnow()

    # ✅ Update user in the database
    result = await users_col.update_one({"_id": oid}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

    updated_user = await users_col.find_one({"_id": oid})
    updated_user["id"] = str(updated_user.pop("_id"))
    updated_user.pop("hashed_password", None)

    return {"success": True, "user": updated_user}


# ---------------------------- LOGIN ----------------------------

@router.post("/login")
async def login(request: LoginRequest):
    try:
        logger.info(f"Login attempt: {request.phone_number}")

        # Special login for predefined admin
        if request.phone_number == "9999" and request.password == "admin123":
            admin_user = await users_col.find_one({"phone_number": "9999", "role": "admin"})
            if not admin_user:
                logger.warning("Creating default super admin user.")
                await users_col.insert_one({
                    "phone_number": "9999",
                    "name": "Super Admin",
                    "role": "admin",
                    "status": UserStatus.approved.value,
                    "hashed_password": get_password_hash("admin123"),
                    "created_at": datetime.utcnow()
                })
                admin_user = await users_col.find_one({"phone_number": "9999", "role": "admin"})

            user_id = str(admin_user["_id"])
            access_token = create_access_token(
                user_id, "admin", expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
            )
            refresh_token = create_refresh_token(user_id)

            return {
                "access_token": access_token,
                "refresh_token": refresh_token,
                "token_type": "bearer",
                "user": {
                    "user_id": user_id,
                    "name": admin_user.get("name", "Admin"),
                    "role": "admin",
                    "status": admin_user.get("status", "approved")
                }
            }

        # Normal user login
        user = await users_col.find_one({"phone_number": request.phone_number})
        if not user:
            logger.error(f"User not found: {request.phone_number}")
            raise HTTPException(status_code=401, detail="Invalid credentials")

        if not verify_password(request.password, user.get("hashed_password")):
            logger.error(f"Invalid password for user: {request.phone_number}")
            raise HTTPException(status_code=401, detail="Invalid credentials")

        if user.get("status") != UserStatus.approved.value:
            logger.warning(f"User {user.get('phone_number')} is not approved.")
            raise HTTPException(status_code=403, detail="Account not approved")

        user_id = str(user["_id"])
        access_token = create_access_token(
            user_id, user["role"], expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        )
        refresh_token = create_refresh_token(user_id)

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "user": {
                "user_id": user_id,
                "name": user.get("name", ""),
                "role": user.get("role", "user"),
                "status": user.get("status", "pending")
            }
        }

    except HTTPException as http_exc:
        # Log and re-raise HTTP exceptions (e.g., 401, 403)
        logger.warning(f"HTTP Exception: {http_exc.detail}")
        raise http_exc
    except Exception as e:
        # Log unexpected errors and return a generic 500 error
        trace = traceback.format_exc()
        logger.error(f"❌ Unexpected login error: {str(e)}\nTraceback:\n{trace}")
        raise HTTPException(status_code=500, detail="Internal server error")

# ---------------------------- REFRESH TOKEN ----------------------------

@router.post("/refresh-token")
async def refresh_token(refresh_token: str = Body(..., embed=True)):
    try:
        payload = decode_token(refresh_token)
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid refresh token")

        user = await users_col.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        new_access_token = create_access_token(
            user_id, user["role"], expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        )
        new_refresh_token = create_refresh_token(user_id)

        return {
            "access_token": new_access_token,
            "refresh_token": new_refresh_token
        }

    except JWTError as e:
        logger.error(f"Refresh token error: {str(e)}")
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
    except Exception as e:
        trace = traceback.format_exc()
        logger.error(f"❌ Unexpected error during token refresh: {str(e)}\nTraceback:\n{trace}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/reset-password")
async def reset_password(data: PasswordResetRequest):
    try:
        logger.info(f"🔧 Password reset requested for: {data.phone_number}")

        # Normalize phone number (assumes Morocco format)
        try:
            parsed_number = parse(data.phone_number, "MA")
            normalized_number = format_number(parsed_number, PhoneNumberFormat.E164)
        except NumberParseException:
            raise HTTPException(status_code=400, detail="Invalid phone number format")

        # Find user by phone number
        user = await users_col.find_one({"phone_number": normalized_number})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # Hash the new password and update it
        hashed_pw = get_password_hash(data.new_password)
        await users_col.update_one(
            {"_id": user["_id"]},
            {"$set": {"hashed_password": hashed_pw, "updated_at": datetime.utcnow()}}
        )

        return {"success": True, "message": "Password reset successful"}

    except HTTPException as http_exc:
        raise http_exc
    except Exception as e:
        logger.error(f"❌ Password reset failed: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail="Failed to reset password")
