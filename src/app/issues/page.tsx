import { PublicIssueCard } from "@/components/public/public-issue-card";
import { PublicShell } from "@/components/public/public-shell";
import { getLoginMethods } from "@/lib/auth/providers";
import { getSessionUser } from "@/lib/auth/session";
import { getIssueBySlug, listIssues } from "@/lib/data/repository";

export default async function PublicIssuesPage() {
  const [user, methods, summaries] = await Promise.all([getSessionUser(), Promise.resolve(getLoginMethods()), listIssues()]);
  const fullIssues = await Promise.all(summaries.map((summary) => getIssueBySlug(summary.id)));

  return (
    <PublicShell user={user} methods={methods}>
      <div className="space-y-6">
        <h1 className="font-sans text-4xl font-semibold">公開イシュー一覧</h1>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {summaries.map((issue, index) => (
            <PublicIssueCard key={issue.id} issue={issue} fullIssue={fullIssues[index] || undefined} />
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
