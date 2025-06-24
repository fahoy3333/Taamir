from app.database import orders_col
from bson import ObjectId

async def get_order_by_id(order_id: str):
    oid = ObjectId(order_id)
    return await orders_col.find_one({"_id": oid})

async def update_order_status(order_id: str, new_status: str):
    oid = ObjectId(order_id)
    await orders_col.update_one({"_id": oid}, {"$set": {"status": new_status}})
    return await orders_col.find_one({"_id": oid})

async def delete_order(order_id: str):
    oid = ObjectId(order_id)
    await orders_col.delete_one({"_id": oid})
    return {"message": "Order deleted"}
