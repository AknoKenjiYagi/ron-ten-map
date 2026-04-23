import { describe, expect, it } from "vitest";

import { mockIssues, mockPreferences, mockViewHistory } from "@/lib/data/mock-data";
import {
  calculateAttentionScore,
  calculateControversyScore,
  calculateDebateScore,
  calculateHotIssueScore,
  calculateIssueRanking,
  calculatePersonalizedScore,
  calculateStanceInterestScore,
} from "@/lib/ranking/scoring";

describe("scoring", () => {
  it("calculates controversy score within range", () => {
    const score = calculateControversyScore({
      sourceCount: 3,
      stanceDiversity: 3,
      commentCount: 8,
      freshnessHours: 3,
      sentimentSwing: 0.8,
    });

    expect(score).toBeGreaterThan(50);
    expect(score).toBeLessThanOrEqual(100);
  });

  it("ranks heated issues above quieter ones", () => {
    const hot = calculateIssueRanking(mockIssues[0]);
    const mild = calculateIssueRanking(mockIssues[1]);
    expect(hot).toBeGreaterThan(mild);
  });

  it("derives pipeline scores within range", () => {
    const attention = calculateAttentionScore({
      xPostCount: 70,
      newsArticleCount: 12,
      uniqueAuthors: 40,
      recencySpike: 80,
      pageViewsOrSearchInterest: 65,
    });
    const debate = calculateDebateScore({
      stanceEntropy: 72,
      replyDepth: 55,
      sentimentVariance: 60,
      quoteShareRatio: 42,
      crossStanceReplyCount: 48,
    });
    const hot = calculateHotIssueScore({ attentionScore: attention, debateScore: debate });
    const stance = calculateStanceInterestScore({
      stancePostCount: 48,
      commentCount: 20,
      replyCount: 16,
      freshness: 70,
    });

    expect(attention).toBeGreaterThan(0);
    expect(debate).toBeGreaterThan(0);
    expect(hot).toBeGreaterThan(0);
    expect(stance).toBeGreaterThan(0);
  });

  it("prefers issues aligned with user interests", () => {
    const score = calculatePersonalizedScore({
      issue: mockIssues[0],
      preferences: mockPreferences,
      history: mockViewHistory,
    });
    expect(score).toBeGreaterThan(70);
  });
});
