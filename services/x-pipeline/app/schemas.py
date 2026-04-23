from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel

from app.models import BudgetUsageSnapshot, CandidateTopic, CollectionRun


class HealthResponse(BaseModel):
    ok: bool
    mode: str
    last_run_at: datetime | None = None
    soft_limited: bool
    hard_limited: bool


class PipelineStatusResponse(BaseModel):
    mode: str
    pipeline_enabled: bool
    counts_enabled: bool
    search_enabled: bool
    stream_enabled: bool
    poll_seconds: int
    last_run_at: datetime | None = None
    recent_runs: list[CollectionRun]
    usage: BudgetUsageSnapshot
    candidate_topics: list[CandidateTopic]


class ReplayResponse(BaseModel):
    ok: bool
    run_id: str
    updated_issue_ids: list[str]
