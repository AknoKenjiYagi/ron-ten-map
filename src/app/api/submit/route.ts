import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionUser } from "@/lib/auth/session";
import { submitIssue } from "@/lib/data/repository";

const schema = z.object({
  articleUrl: z.string().url().optional().or(z.literal("")),
  xPostUrl: z.string().url().optional().or(z.literal("")),
  description: z.string().optional(),
  tags: z.array(z.string()).min(1),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "URLまたはタグの形式が不正です。" }, { status: 400 });
  }

  const { issue } = await submitIssue({
    articleUrl: parsed.data.articleUrl || undefined,
    xPostUrl: parsed.data.xPostUrl || undefined,
    description: parsed.data.description,
    tags: parsed.data.tags,
    userId: user.id,
  });

  return NextResponse.json({ slug: issue.slug });
}
