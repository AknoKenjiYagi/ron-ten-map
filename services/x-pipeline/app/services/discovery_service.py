from __future__ import annotations

from app.contracts import TopicSeedProvider, XDataProvider
from app.models import CandidateTopic, TopicSeed
from app.state import utcnow


class MockTopicSeedProvider:
    async def collect_seeds(self) -> list[TopicSeed]:
        now = utcnow()
        return [
            TopicSeed(id="seed-1", keyword="AI音声 著名人", source_type="mock", seed_confidence=0.93, category_tags=["AI"], created_at=now),
            TopicSeed(id="seed-2", keyword="生成AI 宿題", source_type="rss", seed_confidence=0.82, category_tags=["教育"], created_at=now),
            TopicSeed(id="seed-3", keyword="祭り 中止 自治体", source_type="x_trend", seed_confidence=0.77, category_tags=["自治体"], created_at=now),
        ]


class DiscoveryService:
    def __init__(self, seed_provider: TopicSeedProvider, x_provider: XDataProvider) -> None:
        self.seed_provider = seed_provider
        self.x_provider = x_provider

    async def discover(self) -> list[CandidateTopic]:
        seeds = await self.seed_provider.collect_seeds()
        topics: list[CandidateTopic] = []
        for index, seed in enumerate(seeds, start=1):
            counts = await self.x_provider.count_recent_posts(seed.keyword)
            growth = round(max(1.0, counts["count_1h"] / max(1, counts["count_24h"] / 24)), 2)
            topics.append(
                CandidateTopic(
                    id=f"candidate-{index}",
                    query=seed.keyword,
                    normalized_label=seed.keyword.replace(" OR ", " "),
                    seed_source=seed.source_type,
                    category=seed.category_tags[0] if seed.category_tags else "other",
                    observed_at=utcnow(),
                    count_1h=counts["count_1h"],
                    count_24h=counts["count_24h"],
                    growth_rate=growth,
                    trend_score=min(100, counts["count_1h"] * 0.5 + growth * 10),
                    status="hot" if counts["count_1h"] >= 50 else "pending",
                )
            )
        return topics
