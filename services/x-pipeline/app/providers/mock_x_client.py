from __future__ import annotations

from datetime import timedelta

from app.config import settings
from app.models import BudgetUsageSnapshot, RawPost
from app.state import state, utcnow


class MockXClient:
    def __init__(self) -> None:
        self.topic_posts = self._build_posts()

    def _build_posts(self) -> dict[str, list[RawPost]]:
        now = utcnow()
        datasets: dict[str, list[RawPost]] = {}
        templates = {
            "AI音声 著名人": [
                "本人の同意なく音声を広告に使うのは危険だ。",
                "禁止一辺倒ではなく研究と商用を分けるべき。",
                "プラットフォームのラベル付けが弱すぎる。",
                "事実確認しないまま炎上だけが進んでいる。",
            ],
            "生成AI 宿題": [
                "AI利用申告制のほうが現実的だ。",
                "基礎力が落ちるので段階的な制限が必要。",
                "教師の評価設計を変えないと破綻する。",
                "制度論より運用負荷の議論が足りない。",
            ],
            "祭り 中止 自治体": [
                "安全優先は理解できるが説明不足だ。",
                "住民との対話不足が反発を生んでいる。",
                "感情的批判より費用対効果を出すべき。",
                "誤情報が回っているので一次発表を確認したい。",
            ],
        }
        for topic_index, (keyword, phrases) in enumerate(templates.items(), start=1):
            posts: list[RawPost] = []
            for index in range(24):
                phrase = phrases[index % len(phrases)]
                posts.append(
                    RawPost(
                        id=f"{topic_index}-{index + 1}",
                        topic_id=f"candidate-{topic_index}",
                        external_id=f"{topic_index}8000100{index + 1}",
                        conversation_id=f"conv-{topic_index}-{index // 8 + 1}",
                        author_id=f"author-{topic_index}-{index % 10}",
                        author_handle=f"user_{topic_index}_{index % 10}",
                        body=phrase,
                        url=f"https://x.com/demo/status/{topic_index}8000100{index + 1}",
                        quoted_post_id=None if index % 4 else f"{topic_index}-{max(1, index)}",
                        in_reply_to_post_id=None if index % 5 == 0 else f"{topic_index}-{max(1, index)}",
                        created_at=now - timedelta(minutes=index + topic_index),
                        like_count=20 + index,
                        reply_count=4 + index % 4,
                        repost_count=3 + index % 3,
                        quote_count=1 + index % 2,
                    )
                )
            datasets[keyword] = posts
        return datasets

    async def get_trends(self) -> list[str]:
        return list(self.topic_posts.keys())

    async def count_recent_posts(self, query: str) -> dict[str, int]:
        posts = self.topic_posts.get(query, [])
        return {"count_1h": min(len(posts), 120), "count_24h": len(posts) * 12}

    async def search_recent_posts(self, query: str, since_id: str | None = None, next_token: str | None = None) -> list[RawPost]:
        posts = self.topic_posts.get(query, [])[: settings.pipeline_max_posts_per_topic]
        if since_id:
            posts = [post for post in posts if post.external_id > since_id]
        state.posts = posts
        return posts

    async def search_replies_by_conversation(self, conversation_id: str, since_id: str | None = None) -> list[RawPost]:
        replies = [post for posts in self.topic_posts.values() for post in posts if post.conversation_id == conversation_id and post.in_reply_to_post_id]
        if since_id:
            replies = [post for post in replies if post.external_id > since_id]
        return replies

    async def get_post_by_id(self, post_id: str) -> RawPost | None:
        for posts in self.topic_posts.values():
          for post in posts:
            if post.external_id == post_id or post.id == post_id:
              return post
        return None

    async def get_posts_batch(self, ids: list[str]) -> list[RawPost]:
        found: list[RawPost] = []
        for post_id in ids:
            post = await self.get_post_by_id(post_id)
            if post:
                found.append(post)
        return found

    async def get_usage_snapshot(self) -> BudgetUsageSnapshot:
        return state.budget
