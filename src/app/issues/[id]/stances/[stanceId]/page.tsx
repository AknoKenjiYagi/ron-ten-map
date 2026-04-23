import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { IssueDebateView } from "@/components/issues/issue-debate-view";
import { PublicShell } from "@/components/public/public-shell";
import { getLoginMethods } from "@/lib/auth/providers";
import { getSessionUser } from "@/lib/auth/session";
import { getIssueBySlug } from "@/lib/data/repository";

const appUrl = process.env.APP_URL || "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; stanceId: string }>;
}): Promise<Metadata> {
  const { id, stanceId } = await params;
  const issue = await getIssueBySlug(id);
  const stance = issue?.stances.find((item) => (item.id || item.name) === stanceId);
  if (!issue || !stance) return {};

  const canonical = `${appUrl}/issues/${issue.slug}/stances/${stance.id || stanceId}`;
  return {
    title: `${stance.name} | ${issue.title}`,
    description: stance.summary,
    alternates: { canonical },
    openGraph: {
      title: `${stance.name} | ${issue.title}`,
      description: stance.summary,
      url: canonical,
      images: [{ url: `${canonical}/opengraph-image` }],
    },
  };
}

export default async function StanceFocusPage({
  params,
}: {
  params: Promise<{ id: string; stanceId: string }>;
}) {
  const { id, stanceId } = await params;
  const [issue, user, methods] = await Promise.all([getIssueBySlug(id), getSessionUser(), Promise.resolve(getLoginMethods())]);
  if (!issue) notFound();
  const stance = issue.stances.find((item) => (item.id || item.name) === stanceId);
  if (!stance) notFound();

  return (
    <PublicShell user={user} methods={methods}>
      <div className="space-y-4">
        <div className="rounded-[20px] border border-slate-200 bg-white/85 p-4 text-sm text-slate-700">
          stance 単位の共有URLです。このページを貼ると、論点単位のOGが出ます。
        </div>
        <IssueDebateView issue={issue} />
      </div>
    </PublicShell>
  );
}
