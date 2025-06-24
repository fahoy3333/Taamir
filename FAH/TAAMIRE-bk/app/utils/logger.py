from datetime import datetime
from app.database import logs_col

async def log_action(action, performed_by, role, target, target_id=None, details=None):
    """
    Logs any backend action performed in the system into the 'logs' collection.

    Args:
        action (str): e.g., 'create_user', 'approve_user'
        performed_by (str): e.g., '+212600000000'
        role (str): e.g., 'admin', 'subadmin'
        target (str): e.g., 'User', 'Product'
        target_id (str, optional): ID of the affected item
        details (dict, optional): Any extra data
    """
    log = {
        "action": action,
        "performed_by": performed_by,
        "role": role,
        "target": target,
        "target_id": str(target_id) if target_id else None,
        "details": details or {},
        "timestamp": datetime.utcnow()
    }
    await logs_col.insert_one(log)
