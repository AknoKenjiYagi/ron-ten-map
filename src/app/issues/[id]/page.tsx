import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CommentForm } from "@/components/comments/comment-form";
import { CommentList } from "@/components/comments/comment-list";
import { IssueDebateView } from "@/components/issues/issue-debate-view";
import { IssueParticipationPanel } from "@/components/issues/issue-participation-panel";
import { LiveIssuePanel } from "@/components/live/live-issue-panel";
import { PublicShell } from "@/components/public/public-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginMethods } from "@/lib/auth/providers";
import { getSessionUser } from "@/lib/auth/session";
import { getIssueBySlug, listComments, saveView } from "@/lib/data/repository";

const appUrl = process.env.APP_URL || "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const issue = await getIssueBySlug(id);
  if (!issue) return {};
  const canonical = `${appUrl}/issues/${issue.slug}`;

  return {
    title: issue.title,
    description: issue.summary,
    alternates: { canonical },
    openGraph: {
      title: issue.title,
      description: issue.summary,
      url: canonical,
      images: [{ url: `${canonical}/opengraph-image` }],
    },
  };
}

export default async function IssueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [issue, user, methods] = await Promise.all([getIssueBySlug(id), getSessionUser(), Promise.resolve(getLoginMethods())]);
  if (!issue) notFound();

  if (user) await saveView(user.id, issue.id);
  const comments = await listComments(issue.id);

  return (
    <PublicShell user={user} methods={methods}>
      <div className="space-y-6">
        <IssueDebateView issue={issue} />
        <LiveIssuePanel issueId={issue.slug} />
        <Card>
          <CardHeader>
            <CardTitle>この話題が注目されている理由</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3 text-sm text-slate-700">
            <div className="rounded-[22px] bg-white/80 p-4">X投稿数: {issue.metrics.xPostCount24h}</div>
            <div className="rounded-[22px] bg-white/80 p-4">ニュース件数: {issue.metrics.newsArticleCount}</div>
            <div className="rounded-[22px] bg-white/80 p-4">スタンス分散度: {issue.metrics.stanceEntropy}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>参加アクション</CardTitle>
          </CardHeader>
          <CardContent>
            <IssueParticipationPanel issueId={issue.id} methods={methods} user={user} />
          </CardContent>
        </Card>
        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Card>
            <CardHeader>
              <CardTitle>背景サマリーと主要問い</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-7 text-slate-700">
              <p>{issue.backgroundSummary}</p>
              <div className="space-y-3">
                {issue.keyQuestions.map((question) => (
                  <div key={question} className="rounded-[22px] bg-white/75 px-4 py-3">
                    {question}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <div className="space-y-6">
            <CommentForm issueId={issue.slug} canParticipate={Boolean(user)} loginMethods={methods} />
            <CommentList comments={comments} />
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
