from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel, Field


class TopicSeed(BaseModel):
    id: str
    keyword: str
    source_type: str
    seed_confidence: float
    category_tags: list[str] = Field(default_factory=list)
    created_at: datetime


class CandidateTopic(BaseModel):
    id: str
    query: str
    normalized_label: str
    seed_source: str
    category: str
    observed_at: datetime
    count_1h: int
    count_24h: int
    growth_rate: float
    trend_score: float
    status: str


class RawPost(BaseModel):
    id: str
    topic_id: str
    external_id: str
    conversation_id: str
    author_id: str
    author_handle: str
    body: str
    url: str
    quoted_post_id: str | None = None
    in_reply_to_post_id: str | None = None
    created_at: datetime
    like_count: int = 0
    reply_count: int = 0
    repost_count: int = 0
    quote_count: int = 0
    lang: str = "ja"
    deleted: bool = False


class PostThread(BaseModel):
    id: str
    topic_id: str
    conversation_id: str
    origin_post_id: str
    reply_count: int
    quote_count: int
    depth: int
    last_post_at: datetime


class StanceAssignment(BaseModel):
    id: str
    issue_id: str
    post_id: str
    stance_label: str
    confidence: float
    reasoning: str | None = None
    created_at: datetime


class IssueMetricSnapshot(BaseModel):
    issue_id: str
    x_post_count_24h: int
    news_article_count: int
    reply_thread_count: int
    unique_authors: int
    page_views_or_search_interest: int
    stance_entropy: float
    reply_depth: float
    sentiment_variance: float
    quote_share_ratio: float
    cross_stance_reply_count: float
    recency_spike: float
    emotion_swing: float
    attention_score: float
    debate_score: float
    hot_issue_score: float
    score_breakdown: list[dict[str, float | int | str]]
    representative_keywords: list[str]
    generated_queries: list[str]
    source_origins: list[str]
    updated_at: datetime


class CollectionRun(BaseModel):
    id: str
    mode: str
    source: str
    status: str
    started_at: datetime
    finished_at: datetime | None = None
    topics_scanned: int = 0
    posts_collected: int = 0
    issues_updated: int = 0
    notes: str | None = None


class BudgetUsageSnapshot(BaseModel):
    provider: str
    mode: str
    soft_limit: int
    hard_limit: int
    current_usage: int
    remaining_budget: int
    soft_limited: bool
    hard_limited: bool
    captured_at: datetime
