from __future__ import annotations

from app.contracts import StanceAnalyzer
from app.models import RawPost, StanceAssignment


class StanceService:
    def __init__(self, analyzer: StanceAnalyzer) -> None:
        self.analyzer = analyzer

    async def classify(self, issue_id: str, posts: list[RawPost]) -> list[StanceAssignment]:
        return await self.analyzer.assign_labels(issue_id=issue_id, posts=posts)
