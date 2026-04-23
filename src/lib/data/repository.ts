import { randomUUID } from "node:crypto";

import { prisma } from "@/lib/db/prisma";
import { getAnalyzerProvider } from "@/lib/adapters/analyzer-provider";
import { getNewsSourceProvider } from "@/lib/adapters/news-provider";
import { getXProvider } from "@/lib/adapters/x-provider";
import {
  CATEGORIES,
  mockAnswerEvents,
  mockBudgetUsageSnapshots,
  mockBookmarks,
  mockCandidateTopics,
  mockComments,
  mockComparisonInsights,
  mockCollectionRuns,
  mockFingerprints,
  mockImportJobs,
  mockIssues,
  mockPipelineStatus,
  mockPostAuthors,
  mockPostThreads,
  mockPreferences,
  mockRawPosts,
  mockResearchConsents,
  mockResearchExportJobs,
  mockReplies,
  mockSegmentDefinitions,
  mockSegmentSnapshots,
  mockStanceAssignments,
  mockStanceVotes,
  mockThreadEdges,
  mockTopicQueryStates,
  mockTopicSeeds,
  mockTopics,
  mockUserProfileAttributes,
  mockUsers,
  mockViewHistory,
} from "@/lib/data/mock-data";
import { IssueDiscoveryService } from "@/lib/discovery/issue-discovery-service";
import { buildAnonymousHandle, checkRateLimit, moderateComment, validateCommentContent } from "@/lib/moderation";
import {
  calculateAttentionScore,
  calculateDebateScore,
  calculateHotIssueScore,
  calculateIssueRanking,
  calculatePersonalizedScore,
  toIssueSummary,
} from "@/lib/ranking/scoring";
import type {
  BudgetUsageSnapshotRecord,
  CandidateTopicRecord,
  CommentRecord,
  CollectionRunRecord,
  DebateReplyRecord,
  ImportJobRecord,
  IssueRecord,
  IssueSummary,
  IssueDiscoveryResult,
  LiveIssueDetail,
  LiveIssueSummary,
  MyPageData,
  PipelineStatusRecord,
  RawPostRecord,
  SearchFilters,
  SessionUser,
  ResearchConsentRecord,
  ResearchExportJobRecord,
  StanceAssignmentRecord,
  StanceVoteRecord,
  SubmitInput,
  TopPageData,
  TopicQueryStateRecord,
  TopicSeedRecord,
  UserInsightsData,
  UserOpinionFingerprintRecord,
  UserPreferenceRecord,
  UserRecord,
  AdminResearchData,
} from "@/lib/types";
import { slugify } from "@/lib/utils";

const shouldUseMockStore = () =>
  !process.env.DATABASE_URL || process.env.DATABASE_URL.includes("postgresql://postgres:postgres@localhost:5432/rontenmap");

const memory = {
  issues: structuredClone(mockIssues),
  comments: structuredClone(mockComments),
  replies: structuredClone(mockReplies),
  bookmarks: structuredClone(mockBookmarks),
  preferences: structuredClone(mockPreferences),
  topics: structuredClone(mockTopics),
  users: structuredClone(mockUsers),
  viewHistory: structuredClone(mockViewHistory),
  importJobs: structuredClone(mockImportJobs),
  stanceVotes: structuredClone(mockStanceVotes),
  researchConsents: structuredClone(mockResearchConsents),
  userProfileAttributes: structuredClone(mockUserProfileAttributes),
  answerEvents: structuredClone(mockAnswerEvents),
  fingerprints: structuredClone(mockFingerprints),
  comparisonInsights: structuredClone(mockComparisonInsights),
  segmentDefinitions: structuredClone(mockSegmentDefinitions),
  segmentSnapshots: structuredClone(mockSegmentSnapshots),
  researchExportJobs: structuredClone(mockResearchExportJobs),
  topicSeeds: structuredClone(mockTopicSeeds),
  candidateTopics: structuredClone(mockCandidateTopics),
  topicQueryStates: structuredClone(mockTopicQueryStates),
  rawPosts: structuredClone(mockRawPosts),
  postThreads: structuredClone(mockPostThreads),
  threadEdges: structuredClone(mockThreadEdges),
  postAuthors: structuredClone(mockPostAuthors),
  stanceAssignments: structuredClone(mockStanceAssignments),
  collectionRuns: structuredClone(mockCollectionRuns),
  budgetSnapshots: structuredClone(mockBudgetUsageSnapshots),
  pipelineStatus: structuredClone(mockPipelineStatus),
};

const RESEARCH_VISIBILITY_THRESHOLD = 5;

function enrichIssue(issue: IssueRecord): IssueRecord {
  const commentCount = memory.comments.filter((comment) => comment.issueId === issue.id && comment.status === "VISIBLE").length;
  return {
    ...issue,
    commentCount,
    sourceCount: issue.sources.length,
  };
}

function computeWhyNow(issue: IssueRecord) {
  return [
    `24hで X 投稿が ${issue.metrics.xPostCount24h} 件まで増加`,
    `スタンス分散度 ${issue.metrics.stanceEntropy} / 感情振れ幅 ${issue.metrics.sentimentVariance}`,
    `返信スレッド ${issue.metrics.replyThreadCount} 件、急上昇率 ${issue.metrics.recencySpike}`,
  ];
}

function currentBudgetSnapshot(): BudgetUsageSnapshotRecord {
  return memory.budgetSnapshots[0];
}

export async function getCurrentDemoUser(): Promise<UserRecord> {
  return memory.users[0];
}

export async function getResearchConsent(userId: string): Promise<ResearchConsentRecord> {
  return (
    memory.researchConsents.find((consent) => consent.userId === userId) || {
      id: randomUUID(),
      userId,
      optedIn: false,
      version: "2026-04-mvp",
    }
  );
}

export async function setResearchConsent(userId: string, optedIn: boolean): Promise<ResearchConsentRecord> {
  const current = await getResearchConsent(userId);
  const next: ResearchConsentRecord = {
    ...current,
    optedIn,
    agreedAt: optedIn ? new Date().toISOString() : undefined,
    version: "2026-04-mvp",
  };

  const index = memory.researchConsents.findIndex((consent) => consent.userId === userId);
  if (index >= 0) {
    memory.researchConsents[index] = next;
  } else {
    memory.researchConsents.push(next);
  }

  return next;
}

export async function listIssues(filters: SearchFilters = {}): Promise<IssueSummary[]> {
  const list = memory.issues
    .filter((issue) => {
      const text = `${issue.title} ${issue.summary} ${issue.tags.join(" ")}`.toLowerCase();
      const matchesQuery = filters.query ? text.includes(filters.query.toLowerCase()) : true;
      const matchesTags = filters.tags?.length ? filters.tags.some((tag) => issue.tags.includes(tag)) : true;
      const matchesCategory = filters.category ? issue.tags.includes(filters.category) : true;
      return matchesQuery && matchesTags && matchesCategory;
    })
    .map(enrichIssue)
    .sort((a, b) => calculateIssueRanking(b) - calculateIssueRanking(a))
    .map(toIssueSummary);

  return list;
}

export async function getIssueBySlug(slug: string): Promise<IssueRecord | null> {
  const issue = memory.issues.find((item) => item.slug === slug || item.id === slug);
  return issue ? enrichIssue(issue) : null;
}

export async function getTopPageData(category?: string): Promise<TopPageData> {
  const issues = (await listIssues({ category })).map((summary) => summary);
  const fullIssues = issues
    .map((summary) => memory.issues.find((issue) => issue.id === summary.id))
    .filter(Boolean)
    .map((issue) => enrichIssue(issue as IssueRecord));

  const byTrend = [...fullIssues].sort((a, b) => b.trend24h - a.trend24h).map(toIssueSummary);
  const bySplit = [...fullIssues]
    .sort((a, b) => b.metrics.debateScore - a.metrics.debateScore)
    .map(toIssueSummary);
  const byLatest = [...fullIssues]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map(toIssueSummary);
  const byWeekly = [...fullIssues]
    .sort((a, b) => (b.commentCount + b.sourceCount + b.sharePotential) - (a.commentCount + a.sourceCount + a.sharePotential))
    .map(toIssueSummary);
  const byYearly = [...fullIssues]
    .sort(
      (a, b) =>
        b.metrics.hotIssueScore + b.controversyScore + b.metrics.pageViewsOrSearchInterest -
        (a.metrics.hotIssueScore + a.controversyScore + a.metrics.pageViewsOrSearchInterest),
    )
    .map(toIssueSummary);
  const trendingStances = fullIssues
    .flatMap((issue) =>
      issue.stances.map((stance, index) => ({
        issueSlug: issue.slug,
        issueTitle: issue.title,
        stanceName: stance.name,
        interestScore: stance.interestScore - index,
      })),
    )
    .sort((a, b) => b.interestScore - a.interestScore)
    .slice(0, 6);

  const categoryPool = category ? [category] : [...CATEGORIES];
  const categorySections = categoryPool
    .map((name) => ({
      category: name,
      issues: fullIssues
        .filter((issue) => issue.tags.includes(name))
        .sort((a, b) => b.trend24h - a.trend24h)
        .slice(0, 4)
        .map(toIssueSummary),
    }))
    .filter((section, index) => section.issues.length > 0 || index < 5)
    .slice(0, category ? 1 : 5);

  return {
    featuredIssues: issues.slice(0, 6),
    risingIssues: byTrend.slice(0, 4),
    splitIssues: bySplit.slice(0, 4),
    latestIssues: byLatest.slice(0, 4),
    timeRankings: {
      daily: byTrend.slice(0, 5),
      weekly: byWeekly.slice(0, 5),
      yearly: byYearly.slice(0, 5),
    },
    categorySections,
    trendingStances,
    categories: [...CATEGORIES],
  };
}

export async function listIssueRecords(filters: SearchFilters = {}): Promise<IssueRecord[]> {
  const summaries = await listIssues(filters);
  return summaries
    .map((summary) => memory.issues.find((issue) => issue.id === summary.id))
    .filter((issue): issue is IssueRecord => Boolean(issue))
    .map(enrichIssue);
}

export async function listTopics() {
  return memory.topics;
}

export async function listComments(issueId: string): Promise<CommentRecord[]> {
  return memory.comments
    .filter((comment) => comment.issueId === issueId && comment.status !== "HIDDEN")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function listReplies(commentId: string): Promise<DebateReplyRecord[]> {
  return memory.replies
    .filter((reply) => reply.commentId === commentId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export async function addComment(params: {
  issueId: string;
  user: SessionUser;
  content: string;
}): Promise<{ ok: true; comment: CommentRecord } | { ok: false; error: string }> {
  const validation = validateCommentContent(params.content);
  if (!validation.ok) return { ok: false, error: validation.reason };

  const rateLimit = checkRateLimit(params.user.id);
  if (!rateLimit.ok) return { ok: false, error: rateLimit.reason };

  const issue = await getIssueBySlug(params.issueId);
  if (!issue) return { ok: false, error: "イシューが見つかりません。" };

  const baseComment: CommentRecord = {
    id: randomUUID(),
    issueId: issue.id,
    userId: params.user.id,
    anonymousHandle: buildAnonymousHandle(params.user.id),
    content: params.content.trim(),
    status: "VISIBLE",
    reportCount: 0,
    createdAt: new Date().toISOString(),
  };

  const moderated = moderateComment(baseComment);
  memory.comments.unshift(moderated);
  return { ok: true, comment: moderated };
}

export async function addReply(params: {
  commentId: string;
  user: SessionUser;
  content: string;
}): Promise<{ ok: true; reply: DebateReplyRecord } | { ok: false; error: string }> {
  const validation = validateCommentContent(params.content);
  if (!validation.ok) return { ok: false, error: validation.reason };

  const reply: DebateReplyRecord = {
    id: randomUUID(),
    commentId: params.commentId,
    userId: params.user.id,
    anonymousHandle: buildAnonymousHandle(params.user.id),
    content: params.content.trim(),
    createdAt: new Date().toISOString(),
  };
  memory.replies.push(reply);
  return { ok: true, reply };
}

export async function voteOnStance(params: {
  issueId: string;
  stanceId: string;
  user: SessionUser;
  value: 1 | -1;
}): Promise<StanceVoteRecord> {
  const existingIndex = memory.stanceVotes.findIndex(
    (vote) => vote.issueId === params.issueId && vote.stanceId === params.stanceId && vote.userId === params.user.id,
  );
  const record: StanceVoteRecord = {
    id: existingIndex >= 0 ? memory.stanceVotes[existingIndex].id : randomUUID(),
    issueId: params.issueId,
    stanceId: params.stanceId,
    userId: params.user.id,
    value: params.value,
    createdAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    memory.stanceVotes[existingIndex] = record;
  } else {
    memory.stanceVotes.push(record);
  }

  return record;
}

export async function updateUserPreferences(userId: string, categories: string[]) {
  memory.preferences = memory.preferences.filter((item) => item.userId !== userId);
  memory.preferences.push(
    ...categories.map((category, index) => ({
      id: randomUUID(),
      userId,
      category,
      weight: Math.max(1, categories.length - index),
    })),
  );
}

export async function getMyPageData(user: SessionUser): Promise<MyPageData> {
  const preferences = memory.preferences.filter((item) => item.userId === user.id);
  const history = memory.viewHistory.filter((item) => item.userId === user.id);
  const bookmarkedIds = new Set(memory.bookmarks.filter((bookmark) => bookmark.userId === user.id).map((item) => item.issueId));
  const recentIds = history.sort((a, b) => new Date(b.viewedAt).getTime() - new Date(a.viewedAt).getTime()).map((item) => item.issueId);

  const recommendedIssues = memory.issues
    .map((issue) => ({
      issue,
      score: calculatePersonalizedScore({ issue, preferences, history }),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((entry) => toIssueSummary(enrichIssue(entry.issue)));

  const bookmarkedIssues = memory.issues
    .filter((issue) => bookmarkedIds.has(issue.id))
    .map((issue) => toIssueSummary(enrichIssue(issue)));

  const recentIssues = memory.issues
    .filter((issue) => recentIds.includes(issue.id))
    .sort((a, b) => recentIds.indexOf(a.id) - recentIds.indexOf(b.id))
    .map((issue) => toIssueSummary(enrichIssue(issue)));

  return {
    preferences,
    bookmarkedIssues,
    recentIssues,
    recommendedIssues,
    followingTopics: memory.topics.filter((topic) => recommendedIssues.some((issue) => issue.tags.includes("AI") && topic.slug === "ai-voice-rights")),
  };
}

export async function getAvailableCategories() {
  return [...CATEGORIES];
}

export async function saveView(userId: string, issueId: string) {
  memory.viewHistory.unshift({
    id: randomUUID(),
    userId,
    issueId,
    viewedAt: new Date().toISOString(),
    dwellScore: 1,
  });
}

export async function toggleBookmark(userId: string, issueId: string) {
  const existing = memory.bookmarks.find((bookmark) => bookmark.userId === userId && bookmark.issueId === issueId);
  if (existing) {
    memory.bookmarks = memory.bookmarks.filter((bookmark) => bookmark.id !== existing.id);
    return false;
  }

  memory.bookmarks.push({
    id: randomUUID(),
    userId,
    issueId,
    createdAt: new Date().toISOString(),
  });
  return true;
}

export async function submitIssue(input: SubmitInput): Promise<{ issue: IssueRecord; job: ImportJobRecord }> {
  const discoveryService = new IssueDiscoveryService(getNewsSourceProvider(), getXProvider(), getAnalyzerProvider());
  const { sources, discovery } = await discoveryService.discover(input);

  const issue: IssueRecord = {
    id: randomUUID(),
    slug: `${slugify(discovery.analysis.title)}-${randomUUID().slice(0, 6)}`,
    title: discovery.analysis.title,
    summary: discovery.analysis.summary,
    backgroundSummary:
      input.description || sources.map((source) => source.excerpt).join(" ").slice(0, 240),
    tags: discovery.analysis.tags,
    controversyScore: discovery.analysis.controversyScore,
    keyQuestions: discovery.analysis.keyQuestions,
    stances: discovery.analysis.stances,
    interestAngles: discovery.analysis.interestAngles,
    riskFlags: discovery.analysis.riskFlags,
    confidence: discovery.analysis.confidence,
    sources,
    metrics: {
      ...discovery.metrics,
      issueId: "",
    },
    discoveryLogs: discovery.discoveryLogs,
    commentCount: 0,
    sourceCount: sources.length,
    sharePotential: Math.max(50, discovery.analysis.controversyScore - 5),
    trend24h: discovery.metrics.recencySpike,
    lastActivityAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const job: ImportJobRecord = {
    id: randomUUID(),
    userId: input.userId,
    issueId: issue.id,
    status: "SUCCEEDED",
    sourceUrl: input.articleUrl || input.xPostUrl || "manual://description",
    sourceType: input.articleUrl ? "manual_url" : input.xPostUrl ? "x_url" : "text",
    tags: input.tags,
    inputText: input.description,
    provider: process.env.OPENAI_API_KEY ? "openai" : "mock",
    resultSummary: `Issue "${issue.title}" generated`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  memory.issues.unshift(issue);
  memory.importJobs.unshift(job);
  return { issue, job };
}

export async function listImportJobs() {
  return memory.importJobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getUserByEmail(email: string) {
  return memory.users.find((user) => user.email === email) ?? null;
}

export async function upsertMockUser(params: { email: string; name: string; role?: "USER" | "ADMIN" }) {
  const existing = await getUserByEmail(params.email);
  if (existing) return existing;

  const user: UserRecord = {
    id: randomUUID(),
    email: params.email,
    name: params.name,
    role: params.role ?? "USER",
  };
  memory.users.push(user);
  return user;
}

export async function isAdmin(user?: SessionUser | null) {
  return user?.role === "ADMIN";
}

export async function syncPreferenceFromSession(user: SessionUser, categories: string[]) {
  await updateUserPreferences(user.id, categories);
}

export async function getRepositoryMode() {
  return shouldUseMockStore() ? "mock" : "database";
}

export async function listPreferenceRecords(userId: string): Promise<UserPreferenceRecord[]> {
  return memory.preferences.filter((item) => item.userId === userId);
}

export async function getIssueDiscovery(issueIdOrSlug: string): Promise<IssueDiscoveryResult | null> {
  const issue = await getIssueBySlug(issueIdOrSlug);
  if (!issue) return null;
  return {
    analysis: issue,
    metrics: issue.metrics,
    discoveryLogs: issue.discoveryLogs,
  };
}

export async function getPipelineStatus(): Promise<PipelineStatusRecord> {
  return {
    ...memory.pipelineStatus,
    recentRuns: memory.collectionRuns.slice(0, 10),
    currentRun: memory.collectionRuns[0],
    usage: currentBudgetSnapshot(),
    candidateTopics: memory.candidateTopics,
    lastRunAt: memory.collectionRuns[0]?.startedAt,
    lastSuccessfulRunAt: memory.collectionRuns.find((run) => run.status === "succeeded")?.finishedAt,
  };
}

export async function getPipelineRuns(): Promise<CollectionRunRecord[]> {
  return memory.collectionRuns;
}

export async function listTopicSeeds(): Promise<TopicSeedRecord[]> {
  return memory.topicSeeds;
}

export async function listCandidateTopics(): Promise<CandidateTopicRecord[]> {
  return memory.candidateTopics;
}

export async function listTopicQueryStates(): Promise<TopicQueryStateRecord[]> {
  return memory.topicQueryStates;
}

export async function listRawPosts(topicId?: string): Promise<RawPostRecord[]> {
  return topicId ? memory.rawPosts.filter((post) => post.topicId === topicId) : memory.rawPosts;
}

export async function listStanceAssignments(issueId?: string): Promise<StanceAssignmentRecord[]> {
  return issueId ? memory.stanceAssignments.filter((item) => item.issueId === issueId) : memory.stanceAssignments;
}

export async function getLiveIssues(category?: string): Promise<LiveIssueSummary[]> {
  const issues = await listIssueRecords({ category });
  return issues.map((issue) => ({
    ...toIssueSummary(issue),
    lastSyncedAt: issue.metrics.updatedAt,
    updateState: memory.pipelineStatus.mode === "mock" ? "mock" : "live",
    whyNow: computeWhyNow(issue),
  }));
}

export async function getLiveIssueDetail(issueIdOrSlug: string): Promise<LiveIssueDetail | null> {
  const issue = await getIssueBySlug(issueIdOrSlug);
  if (!issue) return null;
  return {
    issue,
    lastSyncedAt: issue.metrics.updatedAt,
    updateState: memory.pipelineStatus.mode === "mock" ? "mock" : "live",
    whyNow: computeWhyNow(issue),
    currentRun: memory.collectionRuns[0],
  };
}

export async function replayMockPipeline() {
  const issue = memory.issues[0];
  if (!issue) return null;

  const increment = 7;
  issue.metrics.xPostCount24h += increment;
  issue.metrics.replyThreadCount += 2;
  issue.metrics.uniqueAuthors += 3;
  issue.metrics.recencySpike = Math.min(100, issue.metrics.recencySpike + 4);
  issue.metrics.sentimentVariance = Math.min(100, issue.metrics.sentimentVariance + 2);
  issue.metrics.pageViewsOrSearchInterest = Math.min(100, issue.metrics.pageViewsOrSearchInterest + 3);
  issue.metrics.attentionScore = calculateAttentionScore({
    xPostCount: Math.min(100, issue.metrics.xPostCount24h / 2),
    newsArticleCount: issue.metrics.newsArticleCount,
    uniqueAuthors: Math.min(100, issue.metrics.uniqueAuthors),
    recencySpike: issue.metrics.recencySpike,
    pageViewsOrSearchInterest: issue.metrics.pageViewsOrSearchInterest,
  });
  issue.metrics.debateScore = calculateDebateScore({
    stanceEntropy: issue.metrics.stanceEntropy,
    replyDepth: issue.metrics.replyDepth,
    sentimentVariance: issue.metrics.sentimentVariance,
    quoteShareRatio: issue.metrics.quoteShareRatio,
    crossStanceReplyCount: issue.metrics.crossStanceReplyCount,
  });
  issue.metrics.hotIssueScore = calculateHotIssueScore({
    attentionScore: issue.metrics.attentionScore,
    debateScore: issue.metrics.debateScore,
  });
  issue.metrics.updatedAt = new Date().toISOString();
  issue.trend24h = Math.min(99, issue.trend24h + 3);
  issue.lastActivityAt = new Date().toISOString();
  issue.updatedAt = new Date().toISOString();

  const run: CollectionRunRecord = {
    id: randomUUID(),
    mode: "mock",
    source: "replay-demo",
    status: "succeeded",
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    topicsScanned: memory.candidateTopics.length,
    postsCollected: 12,
    issuesUpdated: 1,
    notes: "manual demo replay",
  };
  memory.collectionRuns.unshift(run);

  memory.pipelineStatus = {
    ...memory.pipelineStatus,
    mode: process.env.X_API_USE_MOCK === "false" ? "live" : "mock",
    currentRun: run,
    recentRuns: memory.collectionRuns.slice(0, 10),
    lastRunAt: run.startedAt,
    lastSuccessfulRunAt: run.finishedAt,
  };

  const budget = currentBudgetSnapshot();
  budget.currentUsage += 6;
  budget.remainingBudget = Math.max(0, budget.hardLimit - budget.currentUsage);
  budget.softLimited = budget.currentUsage >= budget.softLimit;
  budget.hardLimited = budget.currentUsage >= budget.hardLimit;
  budget.capturedAt = new Date().toISOString();

  memory.candidateTopics = memory.candidateTopics.map((topic, index) =>
    index === 0
      ? {
          ...topic,
          count1h: topic.count1h + increment,
          count24h: topic.count24h + increment,
          growthRate: Number((topic.growthRate + 0.1).toFixed(2)),
          trendScore: Math.min(100, topic.trendScore + 2),
          observedAt: new Date().toISOString(),
          status: "hot",
        }
      : topic,
  );

  memory.answerEvents.unshift({
    id: randomUUID(),
    userId: "user-demo",
    issueId: issue.id,
    stanceId: issue.stances[0]?.id,
    category: issue.tags[0] || "AI",
    signalType: "x_topic_reaction",
    value: 0.7,
    answeredAt: new Date().toISOString(),
    researchOnly: true,
  });

  return {
    run,
    issue: enrichIssue(issue),
  };
}

export async function getAppHealth() {
  return {
    ok: true,
    repositoryMode: await getRepositoryMode(),
    pipelineMode: memory.pipelineStatus.mode,
    lastRunAt: memory.collectionRuns[0]?.startedAt,
    currentUsage: currentBudgetSnapshot().currentUsage,
  };
}

export async function getUserInsights(user: SessionUser): Promise<UserInsightsData> {
  const consent = await getResearchConsent(user.id);
  const fingerprint =
    memory.fingerprints.find((item) => item.userId === user.id) ||
    ({
      id: randomUUID(),
      userId: user.id,
      dna: [],
      topCategories: [],
      updatedAt: new Date().toISOString(),
    } satisfies UserOpinionFingerprintRecord);

  const comparisons = memory.comparisonInsights.filter((item) => item.userId === user.id);
  const answerEvents = memory.answerEvents.filter((event) => event.userId === user.id && event.researchOnly);
  const categoryAffinity = Object.entries(
    answerEvents.reduce<Record<string, number>>((accumulator, event) => {
      accumulator[event.category] = (accumulator[event.category] || 0) + event.value * 100;
      return accumulator;
    }, {}),
  )
    .map(([category, score]) => ({ category, score: Math.round(score / 2) }))
    .sort((a, b) => b.score - a.score);

  const timeline = answerEvents.map((event) => ({
    period: new Date(event.answeredAt).toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" }),
    score: Math.round(event.value * 100),
  }));

  const visibleSnapshots = memory.segmentSnapshots.filter((snapshot) => snapshot.sampleSize >= RESEARCH_VISIBILITY_THRESHOLD);
  const segmentComparisons = visibleSnapshots.map((snapshot) => ({
    segment: snapshot.segmentName,
    sampleSize: snapshot.sampleSize,
    matchScore: snapshot.segmentName.includes("25-34") ? 81 : 67,
  }));

  return {
    consent,
    fingerprint,
    comparisons,
    categoryAffinity,
    timeline,
    peerClusters: [
      { label: "制度改善志向クラスター", similarity: 82, sampleSize: 16 },
      { label: "自由重視クラスター", similarity: 71, sampleSize: 12 },
      { label: "地域配慮クラスター", similarity: 63, sampleSize: 9 },
    ],
    segmentComparisons,
    disclosure: "この比較は当サービス回答者ベースです。研究利用に同意した回答のみを集計しています。",
  };
}

export async function getAdminResearchData(): Promise<AdminResearchData> {
  const visibleSnapshots = memory.segmentSnapshots.filter((snapshot) => snapshot.sampleSize >= RESEARCH_VISIBILITY_THRESHOLD);

  return {
    disclosure: "この比較は当サービス回答者ベースです。少数セグメントは非表示で、個票は出しません。",
    visibleThreshold: RESEARCH_VISIBILITY_THRESHOLD,
    crossTabs: [
      {
        attribute: "age_band",
        segments: visibleSnapshots.map((snapshot) => ({
          label: snapshot.segmentName,
          sampleSize: snapshot.sampleSize,
          stanceLean: snapshot.stanceDistribution[0]?.label || "不明",
          hotCategories: snapshot.topCategories,
        })),
      },
    ],
    segmentSnapshots: visibleSnapshots,
    commentSummaries: visibleSnapshots.map((snapshot) => ({
      segment: snapshot.segmentName,
      summary: `${snapshot.segmentName} では、設計改善や運用責任に寄せたコメントが目立つ。`,
      sampleSize: snapshot.sampleSize,
    })),
    heatmap: visibleSnapshots.flatMap((snapshot) =>
      memory.issues.slice(0, 3).map((issue) => ({
        topic: issue.title,
        segment: snapshot.segmentName,
        value: Math.min(100, issue.metrics.debateScore + snapshot.sampleSize),
      })),
    ),
    trends: [
      {
        period: "4/10",
        segments: visibleSnapshots.map((snapshot, index) => ({
          segment: snapshot.segmentName,
          value: 42 + index * 9,
        })),
      },
      {
        period: "4/17",
        segments: visibleSnapshots.map((snapshot, index) => ({
          segment: snapshot.segmentName,
          value: 58 + index * 7,
        })),
      },
    ],
    exportJobs: memory.researchExportJobs,
  };
}

export async function exportAggregatedResearchCsv(requestedByUserId: string) {
  const dashboard = await getAdminResearchData();
  const rows = [
    ["segment", "sampleSize", "stanceLean", "topCategories"].join(","),
    ...dashboard.crossTabs.flatMap((table) =>
      table.segments.map((segment) =>
        [segment.label, segment.sampleSize, segment.stanceLean, `"${segment.hotCategories.join(" / ")}"`].join(","),
      ),
    ),
  ];

  const job: ResearchExportJobRecord = {
    id: randomUUID(),
    requestedByUserId,
    scope: "aggregated_research_dashboard",
    status: "SUCCEEDED",
    format: "csv",
    createdAt: new Date().toISOString(),
  };
  memory.researchExportJobs.unshift(job);

  return {
    csv: rows.join("\n"),
    job,
  };
}

void prisma;
