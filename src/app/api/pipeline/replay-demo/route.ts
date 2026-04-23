import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { getPipelineStatus, isAdmin, replayMockPipeline } from "@/lib/data/repository";

export async function POST() {
  const user = await getSessionUser();
  const status = await getPipelineStatus();

  if (!(await isAdmin(user)) && status.mode !== "mock") {
    return NextResponse.json({ error: "管理者のみ実行できます。" }, { status: 403 });
  }

  const result = await replayMockPipeline();
  if (!result) {
    return NextResponse.json({ error: "更新対象がありません。" }, { status: 404 });
  }

  return NextResponse.json(result);
}
