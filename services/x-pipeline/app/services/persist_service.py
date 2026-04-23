from __future__ import annotations

from app.models import CandidateTopic, CollectionRun, PostThread, RawPost, StanceAssignment
from app.state import state


class MemoryPersistenceAdapter:
    async def save_topics(self, topics: list[CandidateTopic]) -> None:
        state.candidate_topics = topics

    async def save_posts(self, posts: list[RawPost]) -> None:
        state.posts = posts

    async def save_threads(self, threads: list[PostThread]) -> None:
        state.threads = threads

    async def save_assignments(self, assignments: list[StanceAssignment]) -> None:
        state.assignments = assignments

    async def save_run(self, run: CollectionRun) -> None:
        state.runs.insert(0, run)
