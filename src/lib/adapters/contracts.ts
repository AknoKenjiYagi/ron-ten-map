import type { IssueAnalysis, SourceItem, SubmitInput } from "@/lib/types";

export interface NewsSourceProvider {
  importSources(input: SubmitInput): Promise<SourceItem[]>;
}

export interface XProvider {
  searchRecentPosts(query: string): Promise<SourceItem[]>;
  countRecentPosts(query: string): Promise<number>;
  lookupPostByUrl(url: string): Promise<SourceItem | null>;
  fetchConversation(conversationId: string): Promise<SourceItem[]>;
  buildQueriesFromKeywords(keywords: string[]): Promise<string[]>;
}

export interface AnalyzerProvider {
  analyze(params: {
    titleHint?: string;
    description?: string;
    tags: string[];
    sources: SourceItem[];
  }): Promise<IssueAnalysis>;
}
