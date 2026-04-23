import { NextResponse } from "next/server";

import { getAppHealth } from "@/lib/data/repository";

export async function GET() {
  return NextResponse.json(await getAppHealth());
}
