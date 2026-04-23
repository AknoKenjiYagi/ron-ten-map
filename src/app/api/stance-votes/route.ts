import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionUser } from "@/lib/auth/session";
import { voteOnStance } from "@/lib/data/repository";

const schema = z.object({
  issueId: z.string().min(1),
  stanceId: z.string().min(1),
  value: z.union([z.literal(1), z.literal(-1)]),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "入力形式が不正です。" }, { status: 400 });

  const vote = await voteOnStance({ ...parsed.data, user });
  return NextResponse.json({ ok: true, vote });
}
