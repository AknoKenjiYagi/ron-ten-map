import Parser from "rss-parser";

import type { NewsSourceProvider } from "@/lib/adapters/contracts";
import type { SourceItem, SubmitInput } from "@/lib/types";
import { slugify } from "@/lib/utils";

export class MockNewsSourceProvider implements NewsSourceProvider {
  async importSources(input: SubmitInput): Promise<SourceItem[]> {
    const records: SourceItem[] = [];

    if (input.articleUrl) {
      records.push({
        id: `source-${slugify(input.articleUrl)}`,
        kind: "MANUAL",
        title: "手動投入ソース",
        publisher: "Manual Import",
        url: input.articleUrl,
        excerpt: input.description || "管理者またはユーザーによる手動登録ソース。",
        content: input.description || "URLからの本文取得は未接続のため、説明文を暫定ソースとして利用。",
        tags: input.tags,
        sourceDate: new Date().toISOString(),
      });
    }

    return records;
  }
}

export class RssNewsSourceProvider implements NewsSourceProvider {
  private parser = new Parser();

  async importSources(input: SubmitInput): Promise<SourceItem[]> {
    const items = await new MockNewsSourceProvider().importSources(input);
    const urls = (process.env.NEWS_RSS_URLS || "").split(",").map((value) => value.trim()).filter(Boolean);

    if (!urls.length) return items;

    try {
      const feeds = await Promise.all(urls.map((url) => this.parser.parseURL(url)));
      for (const feed of feeds) {
        const match = feed.items.find((item) => {
          return input.tags.some((tag) =>
            `${item.title ?? ""} ${item.contentSnippet ?? ""}`.toLowerCase().includes(tag.toLowerCase()),
          );
        });

        if (match?.link) {
          items.push({
            id: `rss-${slugify(match.link)}`,
            kind: "RSS",
            title: match.title ?? "RSS source",
            publisher: feed.title,
            url: match.link,
            excerpt: match.contentSnippet ?? "RSSから取得した要約。",
            content: match.contentSnippet ?? match.content ?? undefined,
            tags: input.tags,
            sourceDate: match.isoDate ?? new Date().toISOString(),
          });
        }
      }
    } catch {
      return items;
    }

    return items;
  }
}

export function getNewsSourceProvider(): NewsSourceProvider {
  const hasRss = Boolean(process.env.NEWS_RSS_URLS);
  return hasRss ? new RssNewsSourceProvider() : new MockNewsSourceProvider();
}
