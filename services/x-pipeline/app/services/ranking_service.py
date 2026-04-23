from __future__ import annotations

from app.models import CandidateTopic, IssueMetricSnapshot, PostThread, RawPost
from app.state import utcnow


def attention_score(x_post_count: int, news_article_count: int, unique_authors: int, recency_spike: int, page_views_or_search_interest: int) -> float:
    return round(
        0.35 * x_post_count
        + 0.20 * news_article_count
        + 0.15 * unique_authors
        + 0.15 * recency_spike
        + 0.15 * page_views_or_search_interest,
        2,
    )


def debate_score(stance_entropy: float, reply_depth: float, sentiment_variance: float, quote_share_ratio: float, cross_stance_reply_count: float) -> float:
    return round(
        0.30 * stance_entropy
        + 0.20 * reply_depth
        + 0.20 * sentiment_variance
        + 0.15 * quote_share_ratio
        + 0.15 * cross_stance_reply_count,
        2,
    )


def hot_issue_score(attention: float, debate: float) -> float:
    return round(0.55 * attention + 0.45 * debate, 2)


def stance_interest_score(stance_post_count: int, comment_count: int, reply_count: int, freshness: int) -> float:
    return round(0.40 * stance_post_count + 0.20 * comment_count + 0.20 * reply_count + 0.20 * freshness, 2)


class DefaultMetricScorer:
    def score(self, topic: CandidateTopic, posts: list[RawPost], threads: list[PostThread]) -> IssueMetricSnapshot:
        unique_authors = len({post.author_id for post in posts})
        reply_depth = max((thread.depth for thread in threads), default=0)
        attention = attention_score(min(100, len(posts) * 3), 4, min(100, unique_authors * 5), min(100, int(topic.growth_rate * 25)), 45)
        debate = debate_score(74.0, min(100, reply_depth * 18), 62.0, 48.0, 41.0)
        return IssueMetricSnapshot(
            issue_id=topic.id,
            x_post_count_24h=len(posts),
            news_article_count=4,
            reply_thread_count=len(threads),
            unique_authors=unique_authors,
            page_views_or_search_interest=45,
            stance_entropy=74,
            reply_depth=reply_depth,
            sentiment_variance=62,
            quote_share_ratio=48,
            cross_stance_reply_count=41,
            recency_spike=min(100, int(topic.growth_rate * 25)),
            emotion_swing=59,
            attention_score=attention,
            debate_score=debate,
            hot_issue_score=hot_issue_score(attention, debate),
            score_breakdown=[
                {"label": "xPostCount", "value": len(posts)},
                {"label": "uniqueAuthors", "value": unique_authors},
                {"label": "recencySpike", "value": min(100, int(topic.growth_rate * 25))},
            ],
            representative_keywords=topic.query.split()[:5],
            generated_queries=[topic.query],
            source_origins=[post.url for post in posts[:3]],
            updated_at=utcnow(),
        )
