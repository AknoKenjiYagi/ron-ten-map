import { describe, expect, it } from "vitest";

import { MockAnalyzerProvider } from "@/lib/adapters/analyzer-provider";

describe("mock analyzer", () => {
  it("returns structured issue analysis", async () => {
    const analyzer = new MockAnalyzerProvider();
    const result = await analyzer.analyze({
      titleHint: "AI音声問題",
      description: "著名人の声をAIで再現した動画が拡散",
      tags: ["AI", "SNS炎上"],
      sources: [
        {
          id: "source-1",
          kind: "NEWS",
          title: "ニュース",
          url: "https://example.com",
          excerpt: "AI音声問題が話題",
          tags: ["AI"],
        },
      ],
    });

    expect(result.title).toBeTruthy();
    expect(result.stances.length).toBeGreaterThanOrEqual(3);
    expect(result.tags).toContain("AI");
  });
});
