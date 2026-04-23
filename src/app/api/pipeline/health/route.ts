import { NextResponse } from "next/server";

import { getPipelineStatus } from "@/lib/data/repository";

export async function GET() {
  const status = await getPipelineStatus();
  return NextResponse.json({
    ok: true,
    mode: status.mode,
    pipelineEnabled: status.pipelineEnabled,
    lastRunAt: status.lastRunAt,
    hardLimited: status.usage.hardLimited,
    softLimited: status.usage.softLimited,
  });
}
