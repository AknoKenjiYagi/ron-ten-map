import { NextResponse } from "next/server";

import { getPipelineStatus } from "@/lib/data/repository";

export async function GET() {
  return NextResponse.json(await getPipelineStatus());
}
