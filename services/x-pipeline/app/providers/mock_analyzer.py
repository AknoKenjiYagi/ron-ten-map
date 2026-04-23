from __future__ import annotations

from collections import Counter

from app.models import CandidateTopic, RawPost, StanceAssignment
from app.state import utcnow


STANCE_RULES = [
    ("oppose", ["危険", "禁止", "越えている", "守るべき"]),
    ("support", ["現実的", "研究", "自由", "申告制"]),
    ("neutral", ["制度", "整理", "運用"]),
    ("meta", ["炎上", "設計", "煽る"]),
    ("fact_check", ["一次", "事実確認", "確認"]),
]


class MockAnalyzer:
    async def assign_labels(self, issue_id: str, posts: list[RawPost]) -> list[StanceAssignment]:
        assignments: list[StanceAssignment] = []
        for index, post in enumerate(posts):
            label = "noise"
            confidence = 0.52
            for candidate, keywords in STANCE_RULES:
                if any(keyword in post.body for keyword in keywords):
                    label = candidate
                    confidence = 0.74
                    break
            assignments.append(
                StanceAssignment(
                    id=f"assignment-{issue_id}-{index + 1}",
                    issue_id=issue_id,
                    post_id=post.id,
                    stance_label=label,
                    confidence=confidence,
                    reasoning="mock rule-based fallback",
                    created_at=utcnow(),
                )
            )
        return assignments

    async def cluster_issue(self, topic: CandidateTopic, posts: list[RawPost], assignments: list[StanceAssignment]) -> dict:
        counts = Counter(assignment.stance_label for assignment in assignments if assignment.stance_label != "noise")
        top_labels = [label for label, _ in counts.most_common(5)] or ["neutral"]
        stance_names = {
            "support": "利用や表現の自由を残すべき",
            "oppose": "制限と保護を強めるべき",
            "neutral": "制度設計を整理すべき",
            "meta": "炎上構造そのものを批判",
            "fact_check": "事実確認を優先",
        }
        stances = []
        for label in top_labels:
            label_posts = [post for post, assignment in zip(posts, assignments) if assignment.stance_label == label][:3]
            stances.append(
                {
                    "id": f"stance-{topic.id}-{label}",
                    "name": stance_names.get(label, label),
                    "summary": label_posts[0].body if label_posts else f"{topic.normalized_label} を {label} の観点から整理。",
                    "arguments": [post.body for post in label_posts[:3]],
                    "representativePostIds": [post.id for post in label_posts],
                    "representativeQuotes": [post.body for post in label_posts[:2]],
                    "interestScore": min(100, counts[label] * 12 + 35),
                    "counterStanceIds": [f"stance-{topic.id}-{other}" for other in top_labels if other != label][:2],
                }
            )
        return {
            "issueTitle": topic.normalized_label,
            "issueSummary": f"{topic.normalized_label} は {', '.join(top_labels[:3])} の論点に分かれている。",
            "stances": stances[:5],
            "interestAngles": [{"name": topic.category, "score": min(100, 55 + len(posts) // 2)}],
            "riskFlags": ["炎上拡大", "誤情報混入"] if "fact_check" in top_labels else ["議論過熱"],
            "confidence": 0.71,
        }
