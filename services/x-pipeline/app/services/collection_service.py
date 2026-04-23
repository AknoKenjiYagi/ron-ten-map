from __future__ import annotations

from app.config import settings
from app.contracts import BudgetGuard, PersistenceAdapter, XDataProvider
from app.models import CollectionRun
from app.services.clustering_service import ClusteringService
from app.services.discovery_service import DiscoveryService
from app.services.ranking_service import DefaultMetricScorer
from app.services.stance_service import StanceService
from app.services.thread_service import ThreadService
from app.state import state, utcnow


class CollectionService:
    def __init__(
        self,
        discovery_service: DiscoveryService,
        x_provider: XDataProvider,
        stance_service: StanceService,
        clustering_service: ClusteringService,
        persistence: PersistenceAdapter,
        budget_guard: BudgetGuard,
    ) -> None:
        self.discovery_service = discovery_service
        self.x_provider = x_provider
        self.stance_service = stance_service
        self.clustering_service = clustering_service
        self.persistence = persistence
        self.budget_guard = budget_guard
        self.thread_service = ThreadService()
        self.metric_scorer = DefaultMetricScorer()

    async def run_once(self, source: str = "scheduled-poll") -> CollectionRun:
        run = CollectionRun(
            id=f"run-{int(utcnow().timestamp())}",
            mode="mock" if settings.x_api_use_mock else "live",
            source=source,
            status="running",
            started_at=utcnow(),
        )
        topics = await self.discovery_service.discover() if self.budget_guard.allow_counts() else []
        await self.persistence.save_topics(topics)

        updated_issue_ids: list[str] = []
        all_posts = []
        all_threads = []
        all_assignments = []
        for topic in topics[: settings.pipeline_max_topics]:
            if topic.status != "hot" or not self.budget_guard.allow_search():
                continue
            posts = await self.x_provider.search_recent_posts(topic.query)
            self.budget_guard.record_usage(len(posts))
            threads = self.thread_service.build_threads(topic.id, posts)
            assignments = await self.stance_service.classify(issue_id=topic.id, posts=posts)
            cluster = await self.clustering_service.cluster(topic, posts, assignments)
            metrics = self.metric_scorer.score(topic, posts, threads)
            state.issue_payloads[topic.id] = {"cluster": cluster, "metrics": metrics.model_dump(mode="json")}
            updated_issue_ids.append(topic.id)
            all_posts.extend(posts)
            all_threads.extend(threads)
            all_assignments.extend(assignments)

        await self.persistence.save_posts(all_posts)
        await self.persistence.save_threads(all_threads)
        await self.persistence.save_assignments(all_assignments)
        run.status = "succeeded"
        run.finished_at = utcnow()
        run.topics_scanned = len(topics)
        run.posts_collected = len(all_posts)
        run.issues_updated = len(updated_issue_ids)
        run.notes = f"updated issues: {', '.join(updated_issue_ids) or 'none'}"
        await self.persistence.save_run(run)
        return run
