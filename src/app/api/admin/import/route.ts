import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";
import { isAdmin, submitIssue } from "@/lib/data/repository";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !(await isAdmin(user))) {
    return NextResponse.json({ error: "権限がありません。" }, { status: 403 });
  }

  const payload = (await request.json()) as {
    articleUrl?: string;
    description?: string;
    tags?: string[];
  };

  const { issue } = await submitIssue({
    articleUrl: payload.articleUrl,
    description: payload.description,
    tags: payload.tags || ["SNS炎上"],
    userId: user.id,
  });

  return NextResponse.json({ slug: issue.slug });
}
