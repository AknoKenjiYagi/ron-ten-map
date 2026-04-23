export type SourceKind = "NEWS" | "X_POST" | "MANUAL" | "RSS";
export type UserRole = "USER" | "ADMIN";
export type CommentStatus = "VISIBLE" | "FLAGGED" | "HIDDEN";
export type AuthProviderKind = "x" | "line" | "mock";
export type CandidateTopicStatus = "pending" | "hot" | "collected" | "suppressed";
export type PipelineMode = "mock" | "live";
export type StanceLabel = "support" | "oppose" | "neutral" | "meta" | "fact_check" | "noise";

export interface SourceItem {
  id: string;
  kind: SourceKind;
  title?: string;
  url: string;
  publisher?: string;
  author?: string;
  excerpt: string;
  content?: string;
  sourceDate?: string;
  tags: string[];
}

export interface IssueAnalysis {
  title: string;
  summary: string;
  tags: string[];
  controversyScore: number;
  keyQuestions: string[];
  stances: Array<{
    id?: string;
    name: string;
    summary: string;
    arguments: string[];
    representativeSourceIds: string[];
    interestScore: number;
    direction: string;
    relatedTags: string[];
    counterStanceIds?: string[];
  }>;
  interestAngles: Array<{
    name: string;
    score: number;
  }>;
  riskFlags: string[];
  confidence: number;
}

export interface CommentRecord {
  id: string;
  issueId: string;
  userId: string;
  anonymousHandle: string;
  content: string;
  status: CommentStatus;
  moderationReason?: string;
  reportCount: number;
  createdAt: string;
}

export interface DebateReplyRecord {
  id: string;
  commentId: string;
  userId: string;
  anonymousHandle: string;
  content: string;
  createdAt: string;
}

export interface StanceVoteRecord {
  id: string;
  issueId: string;
  stanceId: string;
  userId: string;
  value: 1 | -1;
  createdAt: string;
}

export interface IssueMetricSnapshot {
  id: string;
  issueId: string;
  xPostCount24h: number;
  newsArticleCount: number;
  replyThreadCount: number;
  uniqueAuthors: number;
  pageViewsOrSearchInterest: number;
  stanceEntropy: number;
  replyDepth: number;
  sentimentVariance: number;
  quoteShareRatio: number;
  crossStanceReplyCount: number;
  recencySpike: number;
  emotionSwing: number;
  attentionScore: number;
  debateScore: number;
  hotIssueScore: number;
  scoreBreakdown: Array<{ label: string; value: number }>;
  representativeKeywords: string[];
  generatedQueries: string[];
  sourceOrigins: string[];
  updatedAt: string;
}

export interface IssueDiscoveryLogRecord {
  id: string;
  issueId?: string;
  query: string;
  sourceType: string;
  resultCount: number;
  notes?: string;
  createdAt: string;
}

export interface IssueRecord extends IssueAnalysis {
  id: string;
  slug: string;
  topicId?: string;
  backgroundSummary: string;
  sources: SourceItem[];
  metrics: IssueMetricSnapshot;
  discoveryLogs: IssueDiscoveryLogRecord[];
  commentCount: number;
  sourceCount: number;
  sharePotential: number;
  trend24h: number;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TopicRecord {
  id: string;
  slug: string;
  name: string;
  description?: string;
}

export interface BookmarkRecord {
  id: string;
  userId: string;
  issueId: string;
  createdAt: string;
}

export interface ViewHistoryRecord {
  id: string;
  userId: string;
  issueId: string;
  viewedAt: string;
  dwellScore: number;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
  xHandle?: string;
}

export interface UserPreferenceRecord {
  id: string;
  userId: string;
  category: string;
  weight: number;
}

export interface ImportJobRecord {
  id: string;
  userId?: string;
  issueId?: string;
  status: "PENDING" | "PROCESSING" | "SUCCEEDED" | "FAILED";
  sourceUrl: string;
  sourceType: string;
  tags: string[];
  inputText?: string;
  provider: string;
  resultSummary?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  provider?: AuthProviderKind;
}

export interface IssueSummary extends Pick<
  IssueRecord,
  | "id"
  | "slug"
  | "title"
  | "summary"
  | "tags"
  | "controversyScore"
  | "sourceCount"
  | "commentCount"
  | "sharePotential"
  | "lastActivityAt"
> {
  stanceCount: number;
  trend24h: number;
  representativeStances: Array<{
    id: string;
    name: string;
    direction: string;
    interestScore: number;
  }>;
  hotIssueScore: number;
}

export interface ShareTemplate {
  id: "provocative" | "analysis" | "personal" | "dialogue";
  label: string;
  text: string;
  intentUrl: string;
}

export interface ShareTarget {
  text: string;
  intentUrl: string;
  composerUrl: string;
  apiReady: boolean;
  canonicalUrl: string;
  templates: ShareTemplate[];
}

export interface MyPageData {
  preferences: UserPreferenceRecord[];
  bookmarkedIssues: IssueSummary[];
  recentIssues: IssueSummary[];
  recommendedIssues: IssueSummary[];
  followingTopics: TopicRecord[];
}

export interface SubmitInput {
  articleUrl?: string;
  xPostUrl?: string;
  description?: string;
  tags: string[];
  userId?: string;
}

export interface SearchFilters {
  query?: string;
  tags?: string[];
  category?: string;
}

export interface TopPageData {
  featuredIssues: IssueSummary[];
  risingIssues: IssueSummary[];
  splitIssues: IssueSummary[];
  latestIssues: IssueSummary[];
  timeRankings: {
    daily: IssueSummary[];
    weekly: IssueSummary[];
    yearly: IssueSummary[];
  };
  categorySections: Array<{
    category: string;
    issues: IssueSummary[];
  }>;
  trendingStances: Array<{
    issueSlug: string;
    issueTitle: string;
    stanceName: string;
    interestScore: number;
  }>;
  categories: string[];
}

export interface LoginMethod {
  id: AuthProviderKind;
  label: string;
  type: "oauth" | "mock";
  enabled: boolean;
  description: string;
}

export interface IssueDiscoveryResult {
  analysis: IssueAnalysis;
  metrics: IssueMetricSnapshot;
  discoveryLogs: IssueDiscoveryLogRecord[];
}

export interface ResearchConsentRecord {
  id: string;
  userId: string;
  optedIn: boolean;
  agreedAt?: string;
  version: string;
}

export interface UserProfileAttributeRecord {
  id: string;
  userId: string;
  key: string;
  value: string;
  researchOnly: boolean;
}

export interface AnswerEventRecord {
  id: string;
  userId: string;
  issueId: string;
  stanceId?: string;
  category: string;
  signalType: "stance_vote" | "comment" | "reply" | "view" | "x_topic_reaction";
  value: number;
  answeredAt: string;
  researchOnly: boolean;
}

export interface TopicSeedRecord {
  id: string;
  keyword: string;
  sourceType: "manual" | "rss" | "x_trend" | "mock";
  seedConfidence: number;
  categoryTags: string[];
  createdAt: string;
}

export interface CandidateTopicRecord {
  id: string;
  query: string;
  normalizedLabel: string;
  seedSource: string;
  category: string;
  observedAt: string;
  count1h: number;
  count24h: number;
  growthRate: number;
  trendScore: number;
  status: CandidateTopicStatus;
}

export interface TopicQueryStateRecord {
  id: string;
  query: string;
  lastSinceId?: string;
  lastNextToken?: string;
  lastPolledAt?: string;
  dedupeWindowUntil?: string;
}

export interface RawPostRecord {
  id: string;
  topicId: string;
  externalId: string;
  conversationId: string;
  authorId: string;
  authorHandle: string;
  body: string;
  url: string;
  quotedPostId?: string;
  inReplyToPostId?: string;
  createdAt: string;
  likeCount: number;
  replyCount: number;
  repostCount: number;
  quoteCount: number;
  lang?: string;
  deleted?: boolean;
}

export interface ThreadEdgeRecord {
  id: string;
  threadId: string;
  fromPostId: string;
  toPostId: string;
  relation: "reply" | "quote";
}

export interface PostThreadRecord {
  id: string;
  topicId: string;
  conversationId: string;
  originPostId: string;
  replyCount: number;
  quoteCount: number;
  depth: number;
  lastPostAt: string;
}

export interface PostAuthorSnapshotRecord {
  id: string;
  authorId: string;
  handle: string;
  displayName: string;
  followerCount: number;
  verified: boolean;
  capturedAt: string;
}

export interface StanceAssignmentRecord {
  id: string;
  issueId: string;
  postId: string;
  stanceLabel: StanceLabel;
  confidence: number;
  reasoning?: string;
  createdAt: string;
}

export interface CollectionRunRecord {
  id: string;
  mode: PipelineMode;
  source: string;
  status: "running" | "succeeded" | "failed";
  startedAt: string;
  finishedAt?: string;
  topicsScanned: number;
  postsCollected: number;
  issuesUpdated: number;
  notes?: string;
}

export interface BudgetUsageSnapshotRecord {
  id: string;
  provider: string;
  mode: PipelineMode;
  softLimit: number;
  hardLimit: number;
  currentUsage: number;
  remainingBudget: number;
  softLimited: boolean;
  hardLimited: boolean;
  capturedAt: string;
}

export interface PipelineStatusRecord {
  mode: PipelineMode;
  pipelineEnabled: boolean;
  countsEnabled: boolean;
  searchEnabled: boolean;
  streamEnabled: boolean;
  pollSeconds: number;
  lastRunAt?: string;
  lastSuccessfulRunAt?: string;
  currentRun?: CollectionRunRecord;
  recentRuns: CollectionRunRecord[];
  usage: BudgetUsageSnapshotRecord;
  candidateTopics: CandidateTopicRecord[];
}

export interface LiveIssueSummary extends IssueSummary {
  lastSyncedAt: string;
  updateState: "live" | "stale" | "mock";
  whyNow: string[];
}

export interface LiveIssueDetail {
  issue: IssueRecord;
  lastSyncedAt: string;
  updateState: "live" | "stale" | "mock";
  whyNow: string[];
  currentRun?: CollectionRunRecord;
}

export interface UserOpinionFingerprintRecord {
  id: string;
  userId: string;
  dna: Array<{ axis: string; score: number }>;
  topCategories: string[];
  updatedAt: string;
}

export interface SegmentDefinitionRecord {
  id: string;
  name: string;
  description: string;
  attributeFilters: Array<{ key: string; values: string[] }>;
  minimumSampleSize: number;
}

export interface SegmentSnapshotRecord {
  id: string;
  segmentId: string;
  segmentName: string;
  sampleSize: number;
  stanceDistribution: Array<{ stanceId: string; label: string; score: number }>;
  topCategories: string[];
  generatedAt: string;
}

export interface ComparisonInsightRecord {
  id: string;
  userId: string;
  label: string;
  userScore: number;
  benchmarkScore: number;
  delta: number;
}

export interface ResearchExportJobRecord {
  id: string;
  requestedByUserId: string;
  scope: string;
  status: "PENDING" | "SUCCEEDED";
  format: "csv";
  createdAt: string;
}

export interface UserInsightsData {
  consent: ResearchConsentRecord;
  fingerprint: UserOpinionFingerprintRecord;
  comparisons: ComparisonInsightRecord[];
  categoryAffinity: Array<{ category: string; score: number }>;
  timeline: Array<{ period: string; score: number }>;
  peerClusters: Array<{ label: string; similarity: number; sampleSize: number }>;
  segmentComparisons: Array<{ segment: string; sampleSize: number; matchScore: number }>;
  disclosure: string;
}

export interface AdminResearchData {
  disclosure: string;
  visibleThreshold: number;
  crossTabs: Array<{
    attribute: string;
    segments: Array<{ label: string; sampleSize: number; stanceLean: string; hotCategories: string[] }>;
  }>;
  segmentSnapshots: SegmentSnapshotRecord[];
  commentSummaries: Array<{ segment: string; summary: string; sampleSize: number }>;
  heatmap: Array<{ topic: string; segment: string; value: number }>;
  trends: Array<{ period: string; segments: Array<{ segment: string; value: number }> }>;
  exportJobs: ResearchExportJobRecord[];
}
