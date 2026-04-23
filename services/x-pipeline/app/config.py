from __future__ import annotations

import os
from pydantic import BaseModel, Field


class Settings(BaseModel):
    database_url: str = Field(default=os.getenv("DATABASE_URL", "postgresql://postgres:postgres@db:5432/rontenmap"))
    redis_url: str = Field(default=os.getenv("REDIS_URL", "redis://redis:6379/0"))
    x_api_bearer_token: str = Field(default=os.getenv("X_API_BEARER_TOKEN", ""))
    x_api_use_mock: bool = Field(default=os.getenv("X_API_USE_MOCK", "true").lower() != "false")
    openai_api_key: str = Field(default=os.getenv("OPENAI_API_KEY", ""))
    openai_analyzer_model: str = Field(default=os.getenv("OPENAI_ANALYZER_MODEL", "gpt-4.1-mini"))
    pipeline_enable_counts: bool = Field(default=os.getenv("PIPELINE_ENABLE_COUNTS", "true").lower() == "true")
    pipeline_enable_search: bool = Field(default=os.getenv("PIPELINE_ENABLE_SEARCH", "true").lower() == "true")
    pipeline_enable_stream: bool = Field(default=os.getenv("PIPELINE_ENABLE_STREAM", "false").lower() == "true")
    pipeline_poll_seconds: int = Field(default=int(os.getenv("PIPELINE_POLL_SECONDS", "25")))
    pipeline_max_topics: int = Field(default=int(os.getenv("PIPELINE_MAX_TOPICS", "6")))
    pipeline_max_posts_per_topic: int = Field(default=int(os.getenv("PIPELINE_MAX_POSTS_PER_TOPIC", "40")))
    pipeline_reply_depth_limit: int = Field(default=int(os.getenv("PIPELINE_REPLY_DEPTH_LIMIT", "2")))
    pipeline_budget_soft_limit: int = Field(default=int(os.getenv("PIPELINE_BUDGET_SOFT_LIMIT", "700")))
    pipeline_budget_hard_limit: int = Field(default=int(os.getenv("PIPELINE_BUDGET_HARD_LIMIT", "1000")))


settings = Settings()
