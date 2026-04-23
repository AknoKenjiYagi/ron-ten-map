import type { IssueRecord, IssueSummary, UserPreferenceRecord, ViewHistoryRecord } from "@/lib/types";
import { clamp, toInt } from "@/lib/utils";

export function calculateAttentionScore(input: {
  xPostCount: number;
  newsArticleCount: number;
  uniqueAuthors: number;
  recencySpike: number;
  pageViewsOrSearchInterest: number;
}) {
  return toInt(
    clamp(
      0.35 * input.xPostCount +
        0.2 * input.newsArticleCount +
        0.15 * input.uniqueAuthors +
        0.15 * input.recencySpike +
        0.15 * input.pageViewsOrSearchInterest,
      0,
      100,
    ),
  );
}

export function calculateDebateScore(input: {
  stanceEntropy: number;
  replyDepth: number;
  sentimentVariance: number;
  quoteShareRatio: number;
  crossStanceReplyCount: number;
}) {
  return toInt(
    clamp(
      0.3 * input.stanceEntropy +
        0.2 * input.replyDepth +
        0.2 * input.sentimentVariance +
        0.15 * input.quoteShareRatio +
        0.15 * input.crossStanceReplyCount,
      0,
      100,
    ),
  );
}

export function calculateHotIssueScore(input: { attentionScore: number; debateScore: number }) {
  return toInt(clamp(0.55 * input.attentionScore + 0.45 * input.debateScore, 0, 100));
}

export function calculateStanceInterestScore(input: {
  stancePostCount: number;
  commentCount: number;
  replyCount: number;
  freshness: number;
}) {
  return toInt(
    clamp(
      0.4 * input.stancePostCount +
        0.2 * input.commentCount +
        0.2 * input.replyCount +
        0.2 * input.freshness,
      0,
      100,
    ),
  );
}

export function calculateControversyScore(input: {
  sourceCount: number;
  stanceDiversity: number;
  commentCount: number;
  freshnessHours: number;
  sentimentSwing: number;
}) {
  const freshnessBoost = clamp(100 - input.freshnessHours * 2, 10, 100);

  return toInt(
    clamp(
      input.sourceCount * 7 +
        input.stanceDiversity * 18 +
        input.commentCount * 3 +
        freshnessBoost * 0.18 +
        input.sentimentSwing * 20,
      0,
      100,
    ),
  );
}

export function calculateIssueRanking(issue: IssueRecord): number {
  const freshnessHours = Math.max(
    1,
    Math.round((Date.now() - new Date(issue.lastActivityAt).getTime()) / (1000 * 60 * 60)),
  );

  return toInt(
    clamp(
      issue.controversyScore * 0.35 +
        issue.sourceCount * 8 +
        issue.commentCount * 4 +
        issue.sharePotential * 0.25 +
        issue.metrics.hotIssueScore * 0.2 +
        clamp(48 - freshnessHours, 0, 48) * 0.5,
      0,
      100,
    ),
  );
}

export function calculatePersonalizedScore(input: {
  issue: IssueRecord;
  preferences: UserPreferenceRecord[];
  history: ViewHistoryRecord[];
}): number {
  const preferenceScore = input.preferences.reduce((sum, preference) => {
    return input.issue.tags.includes(preference.category) ? sum + preference.weight * 12 : sum;
  }, 0);

  const historyHits = input.history.filter((item) => item.issueId !== input.issue.id);
  const similarityScore = historyHits.length > 0 ? Math.min(historyHits.length * 6, 18) : 0;
  const freshnessHours = Math.max(
    1,
    Math.round((Date.now() - new Date(input.issue.updatedAt).getTime()) / (1000 * 60 * 60)),
  );
  const freshnessScore = clamp(36 - freshnessHours, 0, 36);

  return toInt(
    clamp(
      preferenceScore + similarityScore + freshnessScore + input.issue.controversyScore * 0.4,
      0,
      100,
    ),
  );
}

export function toIssueSummary(issue: IssueRecord): IssueSummary {
  return {
    id: issue.id,
    slug: issue.slug,
    title: issue.title,
    summary: issue.summary,
    tags: issue.tags,
    controversyScore: issue.controversyScore,
    sourceCount: issue.sourceCount,
    commentCount: issue.commentCount,
    sharePotential: issue.sharePotential,
    lastActivityAt: issue.lastActivityAt,
    stanceCount: issue.stances.length,
    trend24h: issue.trend24h,
    representativeStances: issue.stances.slice(0, 3).map((stance, index) => ({
      id: stance.id || `stance-${index + 1}`,
      name: stance.name,
      direction: stance.direction,
      interestScore: stance.interestScore,
    })),
    hotIssueScore: issue.metrics.hotIssueScore,
  };
}
