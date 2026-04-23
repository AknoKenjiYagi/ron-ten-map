import type { XProvider } from "@/lib/adapters/contracts";
import type { SourceItem } from "@/lib/types";
import { slugify } from "@/lib/utils";

export class MockXProvider implements XProvider {
  async searchRecentPosts(query: string): Promise<SourceItem[]> {
    return Array.from({ length: 3 }).map((_, index) => ({
      id: `x-search-${slugify(query)}-${index + 1}`,
      kind: "X_POST",
      title: `Mock X search result ${index + 1}`,
      publisher: "X",
      url: `https://x.com/mock/status/${slugify(query)}-${index + 1}`,
      excerpt: `${query} に関するモック投稿 ${index + 1}`,
      content: `${query} に関するモック投稿 ${index + 1}。賛否や別視点を含むサンプルです。`,
      tags: query.split(/\s+/).filter(Boolean),
      sourceDate: new Date(Date.now() - index * 1000 * 60 * 20).toISOString(),
    }));
  }

  async countRecentPosts(query: string): Promise<number> {
    return Math.max(12, query.length * 3);
  }

  async lookupPostByUrl(url: string): Promise<SourceItem | null> {
    if (!url) return null;

    return {
      id: `x-${slugify(url)}`,
      kind: "X_POST",
      title: "Mock X Post",
      publisher: "X",
      url,
      excerpt: "X API未接続のため、URLを元にしたモック投稿を引用元として扱っています。",
      content: "X API未接続のため、URLを元にしたモック投稿を引用元として扱っています。",
      tags: ["X", "SNS炎上"],
      sourceDate: new Date().toISOString(),
    };
  }

  async fetchConversation(conversationId: string): Promise<SourceItem[]> {
    return Array.from({ length: 2 }).map((_, index) => ({
      id: `conv-${conversationId}-${index + 1}`,
      kind: "X_POST",
      title: `Conversation ${index + 1}`,
      publisher: "X",
      url: `https://x.com/mock/status/${conversationId}-${index + 1}`,
      excerpt: `会話スレッド ${conversationId} のモック返信 ${index + 1}`,
      content: `会話スレッド ${conversationId} のモック返信 ${index + 1}`,
      tags: ["会話", "X"],
      sourceDate: new Date().toISOString(),
    }));
  }

  async buildQueriesFromKeywords(keywords: string[]): Promise<string[]> {
    const core = keywords.slice(0, 4);
    if (!core.length) return ["炎上 OR 論点"];
    return [core.join(" OR "), `${core.slice(0, 2).join(" ")} controversy`, `${core[0]} 論点`];
  }
}

export function getXProvider(): XProvider {
  return new MockXProvider();
}
