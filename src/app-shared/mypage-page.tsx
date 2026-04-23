import { PreferencesForm } from "@/components/forms/preferences-form";
import { IssueCard } from "@/components/issues/issue-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionUser } from "@/lib/auth/session";
import { getAvailableCategories, getMyPageData } from "@/lib/data/repository";

export default async function MyPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const [categories, data] = await Promise.all([getAvailableCategories(), getMyPageData(user)]);

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <PreferencesForm categories={categories} selected={data.preferences.map((item) => item.category)} />
        <Card>
          <CardHeader>
            <CardTitle>フォロー中のトピック</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {data.followingTopics.map((topic) => (
                <Badge key={topic.id} tone="accent">
                  {topic.name}
                </Badge>
              ))}
            </div>
            <p className="text-sm leading-7 text-slate-600">関心カテゴリ、閲覧履歴、保存済みタグ、新しさ、議論スコアでおすすめを出しています。</p>
          </CardContent>
        </Card>
      </section>
      <section className="space-y-3">
        <h2 className="font-sans text-2xl font-semibold">おすすめイシュー</h2>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {data.recommendedIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </section>
    </div>
  );
}
