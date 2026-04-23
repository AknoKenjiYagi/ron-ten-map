from __future__ import annotations

from collections import defaultdict

from app.models import PostThread, RawPost


class ThreadService:
    def build_threads(self, topic_id: str, posts: list[RawPost]) -> list[PostThread]:
        grouped: dict[str, list[RawPost]] = defaultdict(list)
        for post in posts:
            grouped[post.conversation_id].append(post)

        threads: list[PostThread] = []
        for conversation_id, items in grouped.items():
            ordered = sorted(items, key=lambda item: item.created_at)
            origin = next((item for item in ordered if item.in_reply_to_post_id is None), ordered[0])
            threads.append(
                PostThread(
                    id=f"thread-{topic_id}-{conversation_id}",
                    topic_id=topic_id,
                    conversation_id=conversation_id,
                    origin_post_id=origin.id,
                    reply_count=sum(1 for item in ordered if item.in_reply_to_post_id),
                    quote_count=sum(1 for item in ordered if item.quoted_post_id),
                    depth=min(5, len(ordered)),
                    last_post_at=ordered[-1].created_at,
                )
            )
        return threads
