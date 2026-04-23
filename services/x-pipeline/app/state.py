from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timedelta, timezone

from app.config import settings
from app.models import BudgetUsageSnapshot, CandidateTopic, CollectionRun, PostThread, RawPost, StanceAssignment, TopicSeed


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class MemoryState:
    def __init__(self) -> None:
        now = utcnow()
        self.topic_seeds: list[TopicSeed] = [
            TopicSeed(id="seed-1", keyword="AI音声 著名人", source_type="mock", seed_confidence=0.93, category_tags=["AI", "SNS炎上"], created_at=now),
            TopicSeed(id="seed-2", keyword="生成AI 宿題", source_type="rss", seed_confidence=0.82, category_tags=["教育", "AI"], created_at=now),
            TopicSeed(id="seed-3", keyword="祭り 中止 自治体", source_type="x_trend", seed_confidence=0.77, category_tags=["自治体"], created_at=now),
        ]
        self.candidate_topics: list[CandidateTopic] = []
        self.posts: list[RawPost] = []
        self.threads: list[PostThread] = []
        self.assignments: list[StanceAssignment] = []
        self.runs: list[CollectionRun] = []
        self.issue_payloads: dict[str, dict] = {}
        self.budget = BudgetUsageSnapshot(
            provider="x-api",
            mode="mock",
            soft_limit=settings.pipeline_budget_soft_limit,
            hard_limit=settings.pipeline_budget_hard_limit,
            current_usage=0,
            remaining_budget=settings.pipeline_budget_hard_limit,
            soft_limited=False,
            hard_limited=False,
            captured_at=now,
        )


state = MemoryState()
