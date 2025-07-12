from enum import Enum
from typing import Optional, List
from pydantic import BaseModel, Field
from datetime import datetime


# ==== ENUMS ====
class Role(str, Enum):
    admin = "admin"
    subadmin = "subadmin"
    contractor = "contractor"
    homeowner = "homeowner"
    developpeur = "developpeur"
    tachrone = "tachrone"
    fournisseur = "fournisseur"


class UserStatus(str, Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class OrderStatus(str, Enum):
    pending = "pending"
    completed = "completed"
    cancelled = "cancelled"


# ==== AUTH ====
class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[str] = None
    role: Optional[Role] = None


class LoginRequest(BaseModel):
    phone_number: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str
    user: dict


class TokenRequest(BaseModel):
    username: str
    password: str

class PasswordResetRequest(BaseModel):
    phone_number: Optional[str] = None
    new_password: str

# ==== USER ====
class UserBase(BaseModel):
    name: str
    phone_number: str
    service_choice: Optional[int] = None  # 1300 or 500
    selected_tachrone: Optional[str] = None


class UserCreate(UserBase):
    password: str
    role: Role


class UserUpdate(BaseModel):
    name_fr: Optional[str] = None
    phone_number: Optional[str] = None
    password: Optional[str] = None
    service_choice: Optional[int] = None
    selected_tachrone: Optional[str] = None


class UserResponse(UserBase):
    id: Optional[str] = None
    role: Role
    status: UserStatus
    created_at: datetime
    updated_at: Optional[datetime] = None


# ==== PRODUCT ====
class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    category_id: str
    company_id: str
    price: float
    stock: Optional[int] = 0


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[str] = None
    company_id: Optional[str] = None
    price: Optional[float] = None
    stock: Optional[int] = None
    # Ajoutez d'autres champs si besoin (ex: unit, image, specifications, etc.)


class ProductResponse(ProductBase):
    id: str
    created_at: datetime
    updated_at: Optional[datetime] = None


# ==== CATEGORY ====


class ProductMini(BaseModel):
    name: str
    company: str


class CategoryCreate(BaseModel):
    name: str
    # icon: Optional[str] = None  # décommentez si vous voulez gérer l'icône


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    icon: Optional[str] = None


class CategoryResponse(BaseModel):
    id: str
    name: str
    icon: Optional[str] = None
    products: List[ProductMini]


# ==== COMPANY ====
class CompanyCreate(BaseModel):
    name: str
    description: Optional[str] = None


class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None


class CompanyResponse(BaseModel):
    id: Optional[str] = None
    name: str
    description: Optional[str] = None


# ==== ORDER ====
class OrderItem(BaseModel):
    product_id: str
    quantity: int
    notes: Optional[str] = None


class OrderCreate(BaseModel):
    items: List[OrderItem]


class OrderUpdate(BaseModel):
    status: OrderStatus


class TrackingEvent(BaseModel):
    """Represents a single progress update for an order."""

    status: Optional[OrderStatus] = None
    location: Optional[str] = None
    description: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class OrderResponse(BaseModel):
    id: Optional[str] = None
    user_id: Optional[str] = None
    status: OrderStatus
    items: List[OrderItem]
    tracking: Optional[List[TrackingEvent]] = []
    created_at: datetime
    updated_at: Optional[datetime] = None


# ==== ROLE PERMISSIONS ====
class UserRolePermissions(BaseModel):
    create: bool = False
    read: bool = False
    update: bool = False
    delete: bool = False


ROLE_PERMISSIONS = {
    "admin": UserRolePermissions(create=True, read=True, update=True, delete=True),
    "subadmin": UserRolePermissions(create=True, read=True, update=True, delete=False),
    "developpeur": UserRolePermissions(create=True, read=True, update=True, delete=False),
    "tachrone": UserRolePermissions(create=True, read=True, update=True, delete=False),
    "fournisseur": UserRolePermissions(create=True, read=True, update=True, delete=True),
=======
ROLE_PERMISSIONS = {
    "admin": UserRolePermissions(create=True, read=True, update=True, delete=True),
    "subadmin": UserRolePermissions(create=True, read=True, update=True, delete=False),
    "contractor": UserRolePermissions(
        create=True, read=True, update=True, delete=False
    ),
    "homeowner": UserRolePermissions(
        create=False, read=True, update=False, delete=False
    ),
    "developpeur": UserRolePermissions(create=True, read=True, update=True, delete=False),
    "tachrone": UserRolePermissions(create=True, read=True, update=True, delete=False),
    "fournisseur": UserRolePermissions(create=True, read=True, update=True, delete=False),
}


# ==== CHAT ====
class ChatMessage(BaseModel):
    content: str
    sender: str
    timestamp: datetime = datetime.utcnow()


class ChatResponse(BaseModel):
    message: str
    suggestions: List[str] = []
    suggestions: List[str] = []
    suggestions: List[str] = []
    suggestions: List[str] = []
