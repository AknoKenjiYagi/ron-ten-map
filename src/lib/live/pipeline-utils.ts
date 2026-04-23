import type { BudgetUsageSnapshotRecord, CandidateTopicRecord, RawPostRecord } from "@/lib/types";

export function shouldCollectTopic(topic: CandidateTopicRecord, minCount1h = 40, minGrowthRate = 1.2) {
  return topic.count1h >= minCount1h && topic.growthRate >= minGrowthRate && topic.status !== "suppressed";
}

export function dedupeRecentPosts(posts: RawPostRecord[], seenExternalIds: Set<string>) {
  const unique: RawPostRecord[] = [];
  for (const post of posts) {
    if (seenExternalIds.has(post.externalId)) continue;
    seenExternalIds.add(post.externalId);
    unique.push(post);
  }
  return unique;
}

export function getNextSinceId(posts: RawPostRecord[]) {
  return posts
    .map((post) => post.externalId)
    .sort()
    .at(-1);
}

export function applyBudgetUsage(snapshot: BudgetUsageSnapshotRecord, amount: number): BudgetUsageSnapshotRecord {
  const currentUsage = snapshot.currentUsage + amount;
  return {
    ...snapshot,
    currentUsage,
    remainingBudget: Math.max(0, snapshot.hardLimit - currentUsage),
    softLimited: currentUsage >= snapshot.softLimit,
    hardLimited: currentUsage >= snapshot.hardLimit,
    capturedAt: new Date().toISOString(),
  };
}
