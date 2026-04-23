import { NextResponse } from "next/server";

import { getPipelineRuns } from "@/lib/data/repository";

export async function GET() {
  return NextResponse.json({ runs: await getPipelineRuns() });
}
