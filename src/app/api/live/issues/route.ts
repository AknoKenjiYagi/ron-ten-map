import { NextResponse } from "next/server";

import { getLiveIssues } from "@/lib/data/repository";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const issues = await getLiveIssues(category);
  return NextResponse.json({
    issues,
    generatedAt: new Date().toISOString(),
  });
}
