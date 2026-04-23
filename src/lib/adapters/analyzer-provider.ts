import OpenAI from "openai";

import type { AnalyzerProvider } from "@/lib/adapters/contracts";
import { issueAnalysisSchema } from "@/lib/analysis/schema";
import { calculateControversyScore } from "@/lib/ranking/scoring";
import type { IssueAnalysis, SourceItem } from "@/lib/types";

function buildFallbackAnalysis(params: {
  titleHint?: string;
  description?: string;
  tags: string[];
  sources: SourceItem[];
}): IssueAnalysis {
  const title =
    params.titleHint ||
    params.sources[0]?.title ||
    `${params.tags[0] || "話題"}をめぐる論点`;

  const summary =
    params.description ||
    params.sources[0]?.excerpt ||
    "ソース群から争点を整理した簡易サマリーです。";

  const sourceIds = params.sources.map((source) => source.id);
  const controversyScore = calculateControversyScore({
    sourceCount: params.sources.length || 1,
    stanceDiversity: 3,
    commentCount: 0,
    freshnessHours: 2,
    sentimentSwing: 0.7,
  });

  return {
    title,
    summary,
    tags: params.tags.length ? params.tags : ["AI", "SNS炎上"],
    controversyScore,
    keyQuestions: [
      "何を優先して線引きすべきか",
      "誰が責任を負うべきか",
      "運用上の現実解は何か",
    ],
    stances: [
      {
        name: "権利保護を優先",
        summary: "被害が大きいケースから先に制限すべきという立場。",
        arguments: ["商用利用やなりすまし対策を強めるべき", "本人同意を基本線にすべき"],
        representativeSourceIds: sourceIds.slice(0, 2),
        interestScore: 82,
        direction: "反対",
        relatedTags: ["権利保護"],
      },
      {
        name: "用途別ルールで両立",
        summary: "全面禁止ではなく、利用区分に応じてルール化すべきという立場。",
        arguments: ["研究・非商用利用は残す余地がある", "透明性要件でリスクを下げる"],
        representativeSourceIds: sourceIds.slice(0, 2),
        interestScore: 76,
        direction: "中立",
        relatedTags: ["実務設計"],
      },
      {
        name: "配信面の責任が重い",
        summary: "拡散を増幅する仕組みへの対策が必要という立場。",
        arguments: ["ラベル付けと削除導線を強化すべき", "通報・検知を改善すべき"],
        representativeSourceIds: sourceIds,
        interestScore: 71,
        direction: "別視点",
        relatedTags: ["モデレーション"],
      },
    ],
    interestAngles: params.tags.slice(0, 4).map((tag, index) => ({
      name: tag,
      score: Math.max(55, 92 - index * 11),
    })),
    riskFlags: ["解析フォールバック"],
    confidence: 0.56,
  };
}

export class MockAnalyzerProvider implements AnalyzerProvider {
  async analyze(params: {
    titleHint?: string;
    description?: string;
    tags: string[];
    sources: SourceItem[];
  }) {
    return buildFallbackAnalysis(params);
  }
}

export class OpenAIAnalyzerProvider implements AnalyzerProvider {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async analyze(params: {
    titleHint?: string;
    description?: string;
    tags: string[];
    sources: SourceItem[];
  }) {
    const prompt = [
      "ニュース/投稿群を要約し、指定スキーマのJSONのみを返してください。",
      "論点は3〜5個に整理し、各論点には代表引用元source idを含めてください。",
      `titleHint: ${params.titleHint ?? ""}`,
      `description: ${params.description ?? ""}`,
      `tags: ${params.tags.join(", ")}`,
      `sources: ${JSON.stringify(
        params.sources.map((source) => ({
          id: source.id,
          title: source.title,
          excerpt: source.excerpt,
          content: source.content,
          url: source.url,
        })),
      )}`,
    ].join("\n");

    try {
      const response = await this.client.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "You are a structured issue analyzer. Return valid JSON only.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      } as never);

      const content = response.choices[0]?.message?.content;
      const parsed = issueAnalysisSchema.parse(JSON.parse(content || "{}"));
      return parsed;
    } catch {
      return buildFallbackAnalysis(params);
    }
  }
}

export function getAnalyzerProvider(): AnalyzerProvider {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return new MockAnalyzerProvider();
  return new OpenAIAnalyzerProvider(apiKey);
}
