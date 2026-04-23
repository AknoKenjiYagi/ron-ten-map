import { describe, expect, it } from "vitest";

import { buildAnonymousHandle, checkRateLimit, validateCommentContent } from "@/lib/moderation";

describe("moderation", () => {
  it("blocks ng words", () => {
    const result = validateCommentContent("これは死ねと言っている");
    expect(result.ok).toBe(false);
  });

  it("builds anonymous handle from user id", () => {
    expect(buildAnonymousHandle("user-demo")).toMatch(/^匿名/);
  });

  it("rate limits repeated comments", () => {
    const userId = "rate-limit-user";
    for (let index = 0; index < 5; index += 1) {
      expect(checkRateLimit(userId).ok).toBe(true);
    }
    expect(checkRateLimit(userId).ok).toBe(false);
  });
});
