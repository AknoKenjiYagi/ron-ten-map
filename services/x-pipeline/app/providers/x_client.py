from __future__ import annotations

import httpx

from app.config import settings
from app.models import BudgetUsageSnapshot, RawPost
from app.state import utcnow


class XApiClient:
    base_url = "https://api.x.com/2"

    def __init__(self) -> None:
        self.headers = {"Authorization": f"Bearer {settings.x_api_bearer_token}"} if settings.x_api_bearer_token else {}

    async def get_trends(self) -> list[str]:
        return []

    async def count_recent_posts(self, query: str) -> dict[str, int]:
        if not settings.x_api_bearer_token:
            return {"count_1h": 0, "count_24h": 0}
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(f"{self.base_url}/tweets/counts/recent", headers=self.headers, params={"query": query})
            response.raise_for_status()
            data = response.json().get("meta", {})
        return {"count_1h": int(data.get("total_tweet_count", 0)), "count_24h": int(data.get("total_tweet_count", 0))}

    async def search_recent_posts(self, query: str, since_id: str | None = None, next_token: str | None = None) -> list[RawPost]:
        return []

    async def search_replies_by_conversation(self, conversation_id: str, since_id: str | None = None) -> list[RawPost]:
        return []

    async def get_post_by_id(self, post_id: str) -> RawPost | None:
        return None

    async def get_posts_batch(self, ids: list[str]) -> list[RawPost]:
        return []

    async def get_usage_snapshot(self) -> BudgetUsageSnapshot:
        return BudgetUsageSnapshot(
            provider="x-api",
            mode="live",
            soft_limit=settings.pipeline_budget_soft_limit,
            hard_limit=settings.pipeline_budget_hard_limit,
            current_usage=0,
            remaining_budget=settings.pipeline_budget_hard_limit,
            soft_limited=False,
            hard_limited=False,
            captured_at=utcnow(),
        )
