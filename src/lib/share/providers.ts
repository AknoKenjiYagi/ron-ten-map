import type { IssueRecord, ShareTarget } from "@/lib/types";

export interface ShareProvider {
  buildIssueShare(issue: IssueRecord): ShareTarget;
  buildStanceShare(issue: IssueRecord, stanceId: string): ShareTarget;
  buildQuoteShare(issue: IssueRecord, sourceUrl?: string): ShareTarget;
  buildReplyShare(issue: IssueRecord, stanceId: string): ShareTarget;
}

export class XIntentShareProvider implements ShareProvider {
  private appUrl = process.env.APP_URL || "http://localhost:3000";

  private buildTarget(texts: Record<"provocative" | "analysis" | "personal" | "dialogue", string>, canonicalUrl: string): ShareTarget {
    const text = texts.analysis;
    const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    const composerUrl = `https://x.com/intent/post?text=${encodeURIComponent(text)}`;

    return {
      text,
      intentUrl,
      composerUrl,
      apiReady: Boolean(process.env.X_API_WRITE_ENABLED === "true"),
      canonicalUrl,
      templates: [
        { id: "provocative", label: "煽り系", text: texts.provocative, intentUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(texts.provocative)}` },
        { id: "analysis", label: "分析系", text: texts.analysis, intentUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(texts.analysis)}` },
        { id: "personal", label: "自分語り系", text: texts.personal, intentUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(texts.personal)}` },
        { id: "dialogue", label: "対話系", text: texts.dialogue, intentUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(texts.dialogue)}` },
      ],
    };
  }

  buildIssueShare(issue: IssueRecord) {
    const canonicalUrl = `${this.appUrl}/issues/${issue.slug}`;
    const focus = `論点が${issue.stances.length}つに割れていて、いま一番伸びているのは「${issue.stances[0]?.name ?? "論点"}」。`;
    return this.buildTarget(
      {
        provocative: `この話題、賛否がかなり割れてる。${focus} #論点可視化 ${canonicalUrl}`,
        analysis: `論点を読むならこれ。${issue.title} は ${focus} 賛否分布まで見える。 ${canonicalUrl}`,
        personal: `自分は「${issue.stances[0]?.name ?? "論点"}」よりで見ている。${issue.title} の争点整理がわかりやすかった。 ${canonicalUrl}`,
        dialogue: `この話題どう見る？ ${issue.title} の論点が整理されていて、反対意見も追いやすい。 ${canonicalUrl}`,
      },
      canonicalUrl,
    );
  }

  buildStanceShare(issue: IssueRecord, stanceId: string) {
    const stance = issue.stances.find((item) => (item.id || item.name) === stanceId) || issue.stances[0];
    const canonicalUrl = `${this.appUrl}/issues/${issue.slug}/stances/${stance?.id || "stance-1"}`;
    const quote = issue.sources.find((source) => stance?.representativeSourceIds.includes(source.id));
    return this.buildTarget(
      {
        provocative: `この論点だけでもかなり割れてる。「${stance?.name}」派は ${stance?.summary} ${canonicalUrl}`,
        analysis: `「${stance?.name}」の論点ユニット。1行要約: ${stance?.summary} 代表引用: ${quote?.excerpt ?? ""} ${canonicalUrl}`,
        personal: `自分はこの話題だと「${stance?.name}」がいちばん気になる。${canonicalUrl}`,
        dialogue: `「${stance?.name}」支持の理由と反対論点、どっちが筋がいいと思う？ ${canonicalUrl}`,
      },
      canonicalUrl,
    );
  }

  buildQuoteShare(issue: IssueRecord, sourceUrl?: string) {
    const source = issue.sources.find((item) => item.url === sourceUrl) || issue.sources[0];
    const fallbackUrl = `${this.appUrl}/issues/${issue.slug}`;
    const quoteUrl = source?.url || fallbackUrl;
    return this.buildTarget(
      {
        provocative: `元ポストを読むと温度感がわかる。${quoteUrl}`,
        analysis: `代表引用から議論を追う。${source?.excerpt ?? issue.summary} ${quoteUrl}`,
        personal: `この引用がいちばん論点を表していた。${quoteUrl}`,
        dialogue: `この元ポスト、あなたはどう読む？ ${quoteUrl}`,
      },
      quoteUrl,
    );
  }

  buildReplyShare(issue: IssueRecord, stanceId: string) {
    const stance = issue.stances.find((item) => (item.id || item.name) === stanceId) || issue.stances[0];
    const counter = issue.stances.find((item) => stance?.counterStanceIds?.includes(item.id || ""));
    const canonicalUrl = `${this.appUrl}/issues/${issue.slug}/stances/${stance?.id || "stance-1"}`;
    return this.buildTarget(
      {
        provocative: `反対意見にも筋があるけど、ここは「${stance?.name}」の方が強いと思う。${canonicalUrl}`,
        analysis: `反対論点「${counter?.name ?? "別視点"}」を踏まえても、「${stance?.name}」を支持する理由は ${stance?.arguments[0] ?? stance?.summary} ${canonicalUrl}`,
        personal: `自分ならこう返す。「${stance?.arguments[0] ?? stance?.summary}」 ${canonicalUrl}`,
        dialogue: `「${counter?.name ?? "反対論点"}」への返し草案: ${stance?.arguments[0] ?? stance?.summary} ${canonicalUrl}`,
      },
      canonicalUrl,
    );
  }
}

export function getShareProvider(): ShareProvider {
  return new XIntentShareProvider();
}
