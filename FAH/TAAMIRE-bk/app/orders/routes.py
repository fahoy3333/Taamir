from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime

from app.database import orders_col, products_col
from app.models import (
    OrderCreate,
    OrderUpdate,
    OrderResponse,
    OrderStatus,
    TrackingEvent,
)
from app.deps import get_current_user, admin_required

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("/", response_model=OrderResponse)
async def create_order(
    order: OrderCreate, current_user: dict = Depends(get_current_user)
):
    if current_user["role"] not in ["homeowner", "admin"]:
        raise HTTPException(
            status_code=403, detail="Only homeowners or admin can create orders"
        )

    product_ids = [ObjectId(item.product_id) for item in order.items]
    products = await products_col.find({"_id": {"$in": product_ids}}).to_list(None)
    prod_map = {str(prod["_id"]): prod for prod in products}
    order_items = []
    total = 0.0

    for item in order.items:
        prod = prod_map.get(item.product_id)
        if not prod:
            raise HTTPException(
                status_code=404, detail=f"Product {item.product_id} not found"
            )

        if prod.get("stock") is not None and item.quantity > prod["stock"]:
            raise HTTPException(
                status_code=400, detail=f"Not enough stock for {prod['name']}"
            )

        price = prod.get("price", 0.0)
        total += price * item.quantity

        if prod.get("stock") is not None:
            prod["new_stock"] = prod["stock"] - item.quantity

        order_items.append(
            {
                "_id": ObjectId(),
                "product_id": prod["_id"],
                "quantity": item.quantity,
                "notes": item.notes,
                "unit_price": price,
                "created_at": datetime.utcnow(),
            }
        )

    doc = {
        "user_id": current_user["_id"],
        "status": OrderStatus.pending.value,
        "items": order_items,
        "total_amount": total,
        "created_at": datetime.utcnow(),
        "updated_at": None,
        "tracking": [
            {
                "status": OrderStatus.pending.value,
                "location": None,
                "description": "Order created",
                "timestamp": datetime.utcnow(),
            }
        ],
    }

    result = await orders_col.insert_one(doc)

    for prod in prod_map.values():
        if "new_stock" in prod:
            await products_col.update_one(
                {"_id": prod["_id"]}, {"$set": {"stock": prod["new_stock"]}}
            )

    doc["id"] = str(result.inserted_id)
    doc.pop("_id", None)
    doc["user_id"] = str(doc["user_id"])
    for item in doc["items"]:
        item["id"] = str(item["_id"])
        item.pop("_id", None)
        item["product_id"] = str(item["product_id"])
    # Tracking events don't store ObjectId fields

    return doc


@router.get("/", response_model=list[OrderResponse])
async def list_orders(current_user: dict = Depends(get_current_user)):
    query = {}
    if current_user["role"] == "homeowner":
        query = {"user_id": current_user["_id"]}
    elif current_user["role"] == "contractor":
        product_ids = [
            prod["_id"]
            async for prod in products_col.find({"owner_id": current_user["_id"]})
        ]
        query = {"items.product_id": {"$in": product_ids}}

    orders = []
    cursor = orders_col.find(query)
    async for order in cursor:
        order["id"] = str(order["_id"])
        order.pop("_id", None)
        order["user_id"] = str(order["user_id"])
        for item in order["items"]:
            item["id"] = str(item["_id"])
            item.pop("_id", None)
            item["product_id"] = str(item["product_id"])
        orders.append(order)
    return orders


@router.get("/user")
async def get_user_orders(current_user: dict = Depends(get_current_user)):
    """
    Fetch the order history for the current user.
    """
    orders = []
    async for order in orders_col.find({"user_id": current_user["_id"]}):
        order["id"] = str(order["_id"])
        order.pop("_id", None)
        orders.append(order)
    return orders


@router.put("/{order_id}", response_model=OrderResponse)
async def update_order(
    order_id: str, update: OrderUpdate, current_user: dict = Depends(get_current_user)
):
    try:
        oid = ObjectId(order_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid order ID")

    order = await orders_col.find_one({"_id": oid})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if not update.status:
        raise HTTPException(status_code=400, detail="No status provided")

    new_status = (
        update.status.value
        if isinstance(update.status, OrderStatus)
        else str(update.status)
    )

    # Permissions
    if new_status == OrderStatus.cancelled.value:
        if (
            current_user["role"] == "homeowner"
            and order["user_id"] != current_user["_id"]
        ):
            raise HTTPException(status_code=403, detail="Not your order")
        if current_user["role"] != "admin" and current_user["role"] != "homeowner":
            raise HTTPException(status_code=403, detail="Unauthorized")
        if order["status"] != OrderStatus.pending.value:
            raise HTTPException(status_code=400, detail="Cannot cancel in this state")

        for item in order["items"]:
            await products_col.update_one(
                {"_id": item["product_id"]}, {"$inc": {"stock": item["quantity"]}}
            )

    elif new_status == OrderStatus.completed.value:
        if current_user["role"] == "contractor":
            owns_all = True
            for item in order["items"]:
                prod = await products_col.find_one(
                    {"_id": item["product_id"], "owner_id": current_user["_id"]}
                )
                if not prod:
                    owns_all = False
                    break
            if not owns_all:
                raise HTTPException(status_code=403, detail="Unauthorized")
        elif current_user["role"] != "admin":
            raise HTTPException(status_code=403, detail="Unauthorized")
        if order["status"] != OrderStatus.pending.value:
            raise HTTPException(status_code=400, detail="Cannot complete in this state")

    await orders_col.update_one(
        {"_id": oid},
        {
            "$set": {"status": new_status, "updated_at": datetime.utcnow()},
            "$push": {
                "tracking": {
                    "status": new_status,
                    "location": None,
                    "description": f"Status updated to {new_status}",
                    "timestamp": datetime.utcnow(),
                }
            },
        },
    )
    updated = await orders_col.find_one({"_id": oid})
    updated["id"] = str(updated["_id"])
    updated.pop("_id", None)
    updated["user_id"] = str(updated["user_id"])
    for item in updated["items"]:
        item["id"] = str(item["_id"])
        item.pop("_id", None)
        item["product_id"] = str(item["product_id"])
    # tracking events don't need extra processing
    return updated


@router.post("/{order_id}/tracking", response_model=TrackingEvent)
async def add_tracking_event(
    order_id: str,
    event: TrackingEvent,
    current_user: dict = Depends(get_current_user),
):
    """Append a progress update to an order."""
    try:
        oid = ObjectId(order_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid order ID")

    order = await orders_col.find_one({"_id": oid})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if (
        current_user["role"] not in ["admin", "contractor"]
        and order["user_id"] != current_user["_id"]
    ):
        raise HTTPException(status_code=403, detail="Unauthorized")

    await orders_col.update_one({"_id": oid}, {"$push": {"tracking": event.dict()}})
    return event


@router.get("/{order_id}/tracking", response_model=list[TrackingEvent])
async def get_order_tracking(
    order_id: str, current_user: dict = Depends(get_current_user)
):
    """Retrieve tracking history for a specific order."""
    try:
        oid = ObjectId(order_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid order ID")

    order = await orders_col.find_one({"_id": oid})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if (
        current_user["role"] not in ["admin", "contractor"]
        and order["user_id"] != current_user["_id"]
    ):
        raise HTTPException(status_code=403, detail="Unauthorized")

    return order.get("tracking", [])


admin_router = APIRouter(prefix="/admin/orders", tags=["Admin Orders"])


@admin_router.get("/")
async def get_all_orders(admin: dict = Depends(admin_required)):
    """
    Fetch all orders (Admin only).
    """
    try:
        orders = []
        async for order in orders_col.find():
            order["id"] = str(order["_id"])
            order.pop("_id", None)
            orders.append(order)
        return orders
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to fetch orders")
