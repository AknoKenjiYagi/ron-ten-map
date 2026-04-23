import { describe, expect, it } from "vitest";

import { mockBudgetUsageSnapshots, mockCandidateTopics, mockRawPosts } from "@/lib/data/mock-data";
import { applyBudgetUsage, dedupeRecentPosts, getNextSinceId, shouldCollectTopic } from "@/lib/live/pipeline-utils";

describe("pipeline utils", () => {
  it("collects only hot enough topics", () => {
    expect(shouldCollectTopic(mockCandidateTopics[0])).toBe(true);
    expect(shouldCollectTopic({ ...mockCandidateTopics[2], status: "suppressed" })).toBe(false);
  });

  it("dedupes posts by external id", () => {
    const seen = new Set<string>([mockRawPosts[0].externalId]);
    const unique = dedupeRecentPosts(mockRawPosts.slice(0, 3), seen);
    expect(unique).toHaveLength(2);
  });

  it("tracks the latest since_id", () => {
    expect(getNextSinceId(mockRawPosts.slice(0, 4))).toBeTruthy();
  });

  it("applies budget limits", () => {
    const snapshot = applyBudgetUsage(mockBudgetUsageSnapshots[0], 1000);
    expect(snapshot.softLimited).toBe(true);
    expect(snapshot.hardLimited).toBe(true);
  });
});
