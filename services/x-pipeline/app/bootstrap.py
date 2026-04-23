from __future__ import annotations

from app.config import settings
from app.models import BudgetUsageSnapshot
from app.providers.mock_analyzer import MockAnalyzer
from app.providers.mock_x_client import MockXClient
from app.providers.x_client import XApiClient
from app.services.clustering_service import ClusteringService
from app.services.collection_service import CollectionService
from app.services.discovery_service import DiscoveryService, MockTopicSeedProvider
from app.services.persist_service import MemoryPersistenceAdapter
from app.services.stance_service import StanceService
from app.state import state, utcnow


class DefaultBudgetGuard:
    def allow_counts(self) -> bool:
        return not state.budget.hard_limited and settings.pipeline_enable_counts

    def allow_search(self) -> bool:
        return not state.budget.hard_limited and settings.pipeline_enable_search

    def allow_reply_fetch(self) -> bool:
        return not state.budget.soft_limited

    def record_usage(self, amount: int) -> BudgetUsageSnapshot:
        state.budget.current_usage += amount
        state.budget.remaining_budget = max(0, state.budget.hard_limit - state.budget.current_usage)
        state.budget.soft_limited = state.budget.current_usage >= state.budget.soft_limit
        state.budget.hard_limited = state.budget.current_usage >= state.budget.hard_limit
        state.budget.captured_at = utcnow()
        return state.budget

    def snapshot(self) -> BudgetUsageSnapshot:
        return state.budget


def build_collection_service() -> CollectionService:
    x_provider = MockXClient() if settings.x_api_use_mock else XApiClient()
    analyzer = MockAnalyzer()
    discovery_service = DiscoveryService(MockTopicSeedProvider(), x_provider)
    return CollectionService(
        discovery_service=discovery_service,
        x_provider=x_provider,
        stance_service=StanceService(analyzer),
        clustering_service=ClusteringService(analyzer),
        persistence=MemoryPersistenceAdapter(),
        budget_guard=DefaultBudgetGuard(),
    )
