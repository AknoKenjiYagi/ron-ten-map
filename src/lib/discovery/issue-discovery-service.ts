import { randomUUID } from "node:crypto";

import type { AnalyzerProvider, NewsSourceProvider, XProvider } from "@/lib/adapters/contracts";
import type {
  IssueDiscoveryLogRecord,
  IssueDiscoveryResult,
  IssueMetricSnapshot,
  SourceItem,
  SubmitInput,
} from "@/lib/types";
import { calculateAttentionScore, calculateDebateScore, calculateHotIssueScore } from "@/lib/ranking/scoring";
import { slugify } from "@/lib/utils";

export class IssueDiscoveryService {
  constructor(
    private readonly newsProvider: NewsSourceProvider,
    private readonly xProvider: XProvider,
    private readonly analyzer: AnalyzerProvider,
  ) {}

  async discover(input: SubmitInput): Promise<{
    sources: SourceItem[];
    discovery: IssueDiscoveryResult;
  }> {
    const newsSources = await this.newsProvider.importSources(input);
    const urlPost = input.xPostUrl ? await this.xProvider.lookupPostByUrl(input.xPostUrl) : null;
    const keywords = this.extractKeywords({
      description: input.description,
      tags: input.tags,
      sources: [...newsSources, ...(urlPost ? [urlPost] : [])],
    });
    const queries = await this.xProvider.buildQueriesFromKeywords(keywords);
    const searchedPosts = await Promise.all(queries.map((query) => this.xProvider.searchRecentPosts(query)));
    const recentCounts = await Promise.all(queries.map((query) => this.xProvider.countRecentPosts(query)));
    const conversationSeeds = searchedPosts.flat().slice(0, 2);
    const conversations = await Promise.all(
      conversationSeeds.map((source) => this.xProvider.fetchConversation(slugify(source.id))),
    );

    const sources = [
      ...newsSources,
      ...(urlPost ? [urlPost] : []),
      ...searchedPosts.flat(),
      ...conversations.flat(),
    ];

    const analysis = await this.analyzer.analyze({
      titleHint: input.description?.slice(0, 48) || newsSources[0]?.title,
      description: input.description,
      tags: input.tags.length ? input.tags : keywords.slice(0, 4),
      sources,
    });

    const uniqueAuthors = new Set(sources.map((source) => source.publisher || source.author || source.url)).size;
    const xPostCount24h = recentCounts.reduce((sum, count) => sum + count, 0);
    const newsArticleCount = sources.filter((source) => source.kind === "NEWS" || source.kind === "RSS").length;
    const replyThreadCount = conversations.length;
    const pageViewsOrSearchInterest = Math.max(12, keywords.length * 5);
    const recencySpike = Math.min(100, xPostCount24h / 2);
    const stanceEntropy = Math.min(100, analysis.stances.length * 18 + 20);
    const replyDepth = Math.min(100, replyThreadCount * 22 + 18);
    const sentimentVariance = Math.min(100, 50 + analysis.riskFlags.length * 8);
    const quoteShareRatio = Math.min(100, analysis.stances.reduce((sum, stance) => sum + stance.representativeSourceIds.length, 0) * 9);
    const crossStanceReplyCount = Math.min(100, analysis.stances.length * 14);
    const emotionSwing = Math.min(100, sentimentVariance + 8);

    const attentionScore = calculateAttentionScore({
      xPostCount: xPostCount24h,
      newsArticleCount,
      uniqueAuthors,
      recencySpike,
      pageViewsOrSearchInterest,
    });
    const debateScore = calculateDebateScore({
      stanceEntropy,
      replyDepth,
      sentimentVariance,
      quoteShareRatio,
      crossStanceReplyCount,
    });
    const hotIssueScore = calculateHotIssueScore({ attentionScore, debateScore });

    const metrics: IssueMetricSnapshot = {
      id: randomUUID(),
      issueId: "",
      xPostCount24h,
      newsArticleCount,
      replyThreadCount,
      uniqueAuthors,
      pageViewsOrSearchInterest,
      stanceEntropy,
      replyDepth,
      sentimentVariance,
      quoteShareRatio,
      crossStanceReplyCount,
      recencySpike,
      emotionSwing,
      attentionScore,
      debateScore,
      hotIssueScore,
      scoreBreakdown: [
        { label: "xPostCount", value: xPostCount24h },
        { label: "newsArticleCount", value: newsArticleCount },
        { label: "stanceEntropy", value: stanceEntropy },
        { label: "sentimentVariance", value: sentimentVariance },
      ],
      representativeKeywords: keywords.slice(0, 8),
      generatedQueries: queries,
      sourceOrigins: input.articleUrl ? [input.articleUrl] : ["manual://description"],
      updatedAt: new Date().toISOString(),
    };

    const discoveryLogs: IssueDiscoveryLogRecord[] = queries.map((query, index) => ({
      id: randomUUID(),
      query,
      issueId: undefined,
      sourceType: index === 0 ? "x-search" : "x-related",
      resultCount: recentCounts[index] || 0,
      notes: `generated from keywords: ${keywords.join(", ")}`,
      createdAt: new Date().toISOString(),
    }));

    return {
      sources,
      discovery: {
        analysis: {
          ...analysis,
          stances: analysis.stances.map((stance, index) => ({
            ...stance,
            id: stance.id || `stance-${index + 1}`,
            counterStanceIds:
              analysis.stances.length > 1
                ? analysis.stances
                    .filter((_, stanceIndex) => stanceIndex !== index)
                    .slice(0, 2)
                    .map((_, offset) => `stance-${((index + offset + 1) % analysis.stances.length) + 1}`)
                : [],
          })),
        },
        metrics,
        discoveryLogs,
      },
    };
  }

  private extractKeywords(params: {
    description?: string;
    tags: string[];
    sources: SourceItem[];
  }) {
    const text = [
      params.description || "",
      params.tags.join(" "),
      ...params.sources.map((source) => `${source.title || ""} ${source.excerpt}`),
    ]
      .join(" ")
      .replace(/[^\p{L}\p{N}\s]/gu, " ");

    const words = text
      .split(/\s+/)
      .map((word) => word.trim())
      .filter((word) => word.length >= 2);

    return Array.from(new Set(words)).slice(0, 8);
  }
}
