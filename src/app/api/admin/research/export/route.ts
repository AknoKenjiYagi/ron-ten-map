import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { exportAggregatedResearchCsv, isAdmin } from "@/lib/data/repository";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !(await isAdmin(user))) {
    return NextResponse.json({ error: "権限がありません。" }, { status: 403 });
  }

  const { csv } = await exportAggregatedResearchCsv(user.id);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="research-aggregate.csv"',
    },
  });
}
