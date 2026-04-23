from __future__ import annotations

from fastapi import FastAPI

from app.bootstrap import DefaultBudgetGuard, build_collection_service
from app.config import settings
from app.db import get_db_status
from app.schemas import HealthResponse, PipelineStatusResponse, ReplayResponse
from app.state import state

app = FastAPI(title="ron-ten-map x-pipeline", version="0.1.0")


@app.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    guard = DefaultBudgetGuard()
    return HealthResponse(
        ok=True,
        mode="mock" if settings.x_api_use_mock else "live",
        last_run_at=state.runs[0].started_at if state.runs else None,
        soft_limited=guard.snapshot().soft_limited,
        hard_limited=guard.snapshot().hard_limited,
    )


@app.get("/status", response_model=PipelineStatusResponse)
async def status() -> PipelineStatusResponse:
    return PipelineStatusResponse(
        mode="mock" if settings.x_api_use_mock else "live",
        pipeline_enabled=True,
        counts_enabled=settings.pipeline_enable_counts,
        search_enabled=settings.pipeline_enable_search,
        stream_enabled=settings.pipeline_enable_stream,
        poll_seconds=settings.pipeline_poll_seconds,
        last_run_at=state.runs[0].started_at if state.runs else None,
        recent_runs=state.runs[:10],
        usage=state.budget,
        candidate_topics=state.candidate_topics,
    )


@app.get("/runs")
async def runs() -> dict:
    return {"runs": state.runs[:20]}


@app.post("/replay-demo", response_model=ReplayResponse)
async def replay_demo() -> ReplayResponse:
    service = build_collection_service()
    run = await service.run_once(source="replay-demo")
    return ReplayResponse(ok=True, run_id=run.id, updated_issue_ids=list(state.issue_payloads.keys()))


@app.get("/issues")
async def issues() -> dict:
    return {"issues": state.issue_payloads}


@app.get("/issues/{issue_id}")
async def issue_detail(issue_id: str) -> dict:
    return state.issue_payloads.get(issue_id, {})


@app.get("/db")
async def db_status() -> dict:
    return await get_db_status()
