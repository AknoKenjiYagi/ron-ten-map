import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/live/issues/route";

describe("GET /api/live/issues", () => {
  it("returns live issues payload", async () => {
    const response = await GET(new Request("http://localhost:3000/api/live/issues"));
    const data = await response.json();
    expect(Array.isArray(data.issues)).toBe(true);
    expect(data.issues.length).toBeGreaterThan(0);
  });
});
