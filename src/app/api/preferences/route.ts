import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionUser } from "@/lib/auth/session";
import { syncPreferenceFromSession } from "@/lib/data/repository";

const schema = z.object({
  categories: z.array(z.string()),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "カテゴリ形式が不正です。" }, { status: 400 });
  }

  await syncPreferenceFromSession(user, parsed.data.categories);
  return NextResponse.json({ ok: true });
}
