import { NextResponse } from "next/server";

import { getLiveIssueDetail } from "@/lib/data/repository";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = await getLiveIssueDetail(id);
  if (!detail) {
    return NextResponse.json({ error: "Issue not found" }, { status: 404 });
  }
  return NextResponse.json(detail);
}
