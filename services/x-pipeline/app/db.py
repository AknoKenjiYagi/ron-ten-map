from __future__ import annotations

from app.config import settings


async def get_db_status() -> dict:
    return {
        "database_url": settings.database_url,
        "redis_url": settings.redis_url,
        "mode": "memory-fallback",
    }
