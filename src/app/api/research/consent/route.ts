import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionUser } from "@/lib/auth/session";
import { setResearchConsent } from "@/lib/data/repository";

const schema = z.object({
  optedIn: z.boolean(),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "入力値が不正です。" }, { status: 400 });

  const consent = await setResearchConsent(user.id, parsed.data.optedIn);
  return NextResponse.json({ ok: true, consent });
}
