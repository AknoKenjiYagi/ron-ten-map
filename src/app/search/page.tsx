import { PublicShell } from "@/components/public/public-shell";
import { IssueCard } from "@/components/issues/issue-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getLoginMethods } from "@/lib/auth/providers";
import { getSessionUser } from "@/lib/auth/session";
import { listIssues } from "@/lib/data/repository";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const [issues, user, methods] = await Promise.all([listIssues({ query: q }), getSessionUser(), Promise.resolve(getLoginMethods())]);

  return (
    <PublicShell user={user} methods={methods}>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>検索</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-3 md:grid-cols-[1fr_auto]">
              <Input name="q" defaultValue={q} placeholder="キーワード、タグ、ニュース名" />
              <button className="h-11 rounded-full bg-slate-950 px-5 text-sm font-medium text-white">検索</button>
            </form>
          </CardContent>
        </Card>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {issues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
