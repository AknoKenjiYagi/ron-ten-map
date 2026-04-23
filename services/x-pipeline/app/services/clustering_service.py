from __future__ import annotations

from app.contracts import ClusteringProvider
from app.models import CandidateTopic, RawPost, StanceAssignment


class ClusteringService:
    def __init__(self, provider: ClusteringProvider) -> None:
        self.provider = provider

    async def cluster(self, topic: CandidateTopic, posts: list[RawPost], assignments: list[StanceAssignment]) -> dict:
        return await self.provider.cluster_issue(topic=topic, posts=posts, assignments=assignments)
