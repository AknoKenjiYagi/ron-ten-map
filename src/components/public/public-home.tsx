import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, CalendarClock, Flame, MessageSquareQuote, Search, TrendingUp } from "lucide-react";

import { PublicIssueCard } from "@/components/public/public-issue-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { IssueRecord, LoginMethod, SessionUser, TopPageData } from "@/lib/types";

function SidebarList({
  title,
  items,
  icon,
}: {
  title: string;
  items: Array<{ label: string; sublabel?: string; href: string; value?: string }>;
  icon?: ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="news-column-title">{title}</div>
          {icon}
        </div>
      </CardHeader>
      <CardContent className="space-y-2 pt-0">
        {items.length ? (
          items.map((item) => (
            <Link
              key={`${title}-${item.label}`}
              href={item.href}
              className="group block rounded-[18px] border border-slate-200/70 bg-white/72 px-3 py-3 hover:bg-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="line-clamp-2 text-sm font-medium leading-5 text-slate-900">{item.label}</div>
                  {item.sublabel ? <div className="mt-1 text-xs leading-5 text-slate-500">{item.sublabel}</div> : null}
                </div>
                {item.value ? (
                  <span className="rounded-full bg-slate-950/6 px-2 py-1 text-[11px] font-medium text-slate-700">
                    {item.value}
                  </span>
                ) : null}
              </div>
            </Link>
          ))
        ) : (
          <div className="rounded-[18px] border border-dashed border-slate-300/80 bg-white/55 px-3 py-5 text-sm text-slate-500">
            まだ表示できるデータがありません。
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RankingPanel({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  items: TopPageData["featuredIssues"];
}) {
  return (
    <Card className="bg-[rgba(255,253,249,0.96)]">
      <CardHeader className="pb-3">
        <div className="news-column-title">{title}</div>
        <div className="text-xs leading-5 text-slate-500">{description}</div>
      </CardHeader>
      <CardContent className="space-y-2 pt-0">
        {items.length ? (
          items.map((issue, index) => (
            <Link
              key={`${title}-${issue.id}`}
              href={`/issues/${issue.slug}`}
              className="flex items-start justify-between gap-3 rounded-[18px] border border-slate-200/70 bg-white/76 px-3 py-3 hover:bg-white"
            >
              <div className="flex min-w-0 gap-3">
                <span className="mt-0.5 text-sm font-semibold text-slate-400">{String(index + 1).padStart(2, "0")}</span>
                <div className="min-w-0">
                  <div className="line-clamp-2 text-sm font-medium leading-5 text-slate-900">{issue.title}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    議論 {issue.controversyScore} / 24h +{issue.trend24h}% / 論点 {issue.stanceCount}
                  </div>
                </div>
              </div>
              <Badge tone="muted">{issue.hotIssueScore}</Badge>
            </Link>
          ))
        ) : (
          <div className="rounded-[18px] border border-dashed border-slate-300/80 bg-white/55 px-3 py-5 text-sm text-slate-500">
            まだ話題が集まっていません。
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CategoryShelf({
  category,
  issues,
}: {
  category: string;
  issues: TopPageData["featuredIssues"];
}) {
  return (
    <Card className="bg-[rgba(255,253,249,0.96)]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="news-column-title">{category}</div>
            <div className="mt-1 text-sm text-slate-600">Xで拾われやすい話題をカテゴリ別に整理</div>
          </div>
          <Link href={`/?category=${encodeURIComponent(category)}`}>
            <Badge tone="accent">カテゴリを見る</Badge>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="grid gap-2 pt-0 md:grid-cols-2">
        {issues.length ? (
          issues.map((issue) => (
            <Link
              key={`${category}-${issue.id}`}
              href={`/issues/${issue.slug}`}
              className="rounded-[18px] border border-slate-200/70 bg-white/76 px-4 py-3 hover:bg-white"
            >
              <div className="line-clamp-2 text-sm font-medium leading-5 text-slate-900">{issue.title}</div>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-500">
                <span>24h +{issue.trend24h}%</span>
                <span>議論 {issue.controversyScore}</span>
                <span>ソース {issue.sourceCount}</span>
              </div>
            </Link>
          ))
        ) : (
          <div className="rounded-[18px] border border-dashed border-slate-300/80 bg-white/55 px-4 py-6 text-sm text-slate-500 md:col-span-2">
            このカテゴリの話題は収集中です。
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function PublicHome({
  data,
  allIssues,
  selectedCategory,
  user,
  methods,
}: {
  data: TopPageData;
  allIssues: IssueRecord[];
  selectedCategory?: string;
  user: SessionUser | null;
  methods: LoginMethod[];
}) {
  const lookup = new Map(allIssues.map((issue) => [issue.id, issue]));
  const enabledMethods = methods.filter((method) => method.enabled);
  const leadIssue = data.featuredIssues[0];

  return (
    <div className="space-y-4 lg:space-y-5">
      <section className="ticker-strip rounded-[20px] px-3 py-2.5 lg:px-4 lg:py-3">
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-700 lg:text-xs">
          <span className="rounded-full bg-red-600 px-2 py-0.5 font-semibold text-white">LIVE</span>
          {data.trendingStances.slice(0, 5).map((item) => (
            <Link
              key={`${item.issueSlug}-${item.stanceName}`}
              href={`/issues/${item.issueSlug}`}
              className="inline-flex items-center gap-2 rounded-full bg-white/55 px-2.5 py-1 hover:bg-white/80"
            >
              <span className="text-slate-500">{item.issueTitle}</span>
              <span className="font-medium text-slate-900">{item.stanceName}</span>
              <span className="text-emerald-700">+{item.interestScore}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <SidebarList
            title="急上昇トピック"
            icon={<TrendingUp className="h-4 w-4 text-emerald-700" />}
            items={data.risingIssues.map((issue) => ({
              href: `/issues/${issue.slug}`,
              label: issue.title,
              sublabel: `24h +${issue.trend24h}%`,
              value: `${issue.hotIssueScore}`,
            }))}
          />

          <Card className="bg-[rgba(255,253,249,0.95)]">
            <CardHeader className="pb-3">
              <div className="news-column-title">ホットタグ</div>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 pt-0">
              {data.categories.map((category) => (
                <Link key={category} href={category === selectedCategory ? "/" : `/?category=${encodeURIComponent(category)}`}>
                  <Badge tone={selectedCategory === category ? "accent" : "muted"}>{category}</Badge>
                </Link>
              ))}
            </CardContent>
          </Card>

          <SidebarList
            title="直近上昇論点"
            icon={<Flame className="h-4 w-4 text-orange-600" />}
            items={data.trendingStances.slice(0, 5).map((item) => ({
              href: `/issues/${item.issueSlug}`,
              label: item.stanceName,
              sublabel: item.issueTitle,
              value: `+${item.interestScore}`,
            }))}
          />
        </div>

        <div className="space-y-4">
          <Card className="overflow-hidden bg-[rgba(255,253,249,0.96)]">
            <CardContent className="p-5 lg:p-6">
              <div className="space-y-5">
                <div className="space-y-3 editorial-divider">
                  <div className="news-column-title">炎上中</div>
                  <h1 className="max-w-4xl font-sans text-3xl font-semibold leading-tight sm:text-[2.2rem]">
                    いま割れている論点を、静かに整理して読む。
                  </h1>
                  <p className="max-w-3xl text-sm leading-7 text-slate-600">
                    ニュースやXの声を追いながら、どこで意見が分かれているかを見やすくまとめています。
                    読むだけなら公開。スタンス表明、返信、保存はログイン後に使えます。
                  </p>
                </div>
                <form action="/" className="grid gap-2 md:grid-cols-[1fr_auto]">
                  <label className="relative block">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      name="q"
                      placeholder="記事名、論点、人物、タグで検索"
                      className="h-11 rounded-2xl border-slate-200/80 bg-white pl-10"
                      aria-label="記事や論点を検索"
                    />
                  </label>
                  <Button className="h-11 rounded-2xl">検索する</Button>
                </form>
                <div className="flex flex-wrap gap-2">
                  {data.categories.slice(0, 8).map((category) => (
                    <Link key={`quick-${category}`} href={category === selectedCategory ? "/" : `/?category=${encodeURIComponent(category)}`}>
                      <Badge tone={selectedCategory === category ? "accent" : "muted"}>{category}</Badge>
                    </Link>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 border-t border-slate-200/80 pt-4 text-sm text-slate-600">
                  {leadIssue ? (
                    <Link href={`/issues/${leadIssue.slug}`} className="font-medium text-slate-900 hover:text-slate-700 community-dot">
                      いま注目: {leadIssue.title}
                    </Link>
                  ) : null}
                  <span className="text-slate-300">/</span>
                  <span>ログイン方法: {enabledMethods.map((method) => method.label).join(" / ") || "Mock Login"}</span>
                  <span className="text-slate-300">/</span>
                  <Link href={user ? "/mypage" : "/login"} className="inline-flex items-center gap-1 font-medium text-slate-900 hover:text-slate-700">
                    {user ? "マイページへ" : "ログインして参加"}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <section className="grid gap-3 lg:grid-cols-3">
            <RankingPanel
              title="日次ランキング"
              description="この24時間で伸びた話題"
              items={data.timeRankings.daily}
            />
            <RankingPanel
              title="週間ランキング"
              description="この1週間で議論が続いた話題"
              items={data.timeRankings.weekly}
            />
            <RankingPanel
              title="年間ランキング"
              description="長く引用され続ける大型テーマ"
              items={data.timeRankings.yearly}
            />
          </section>

          <div className="grid gap-3">
            {data.featuredIssues.length ? (
              data.featuredIssues.map((issue) => (
                <PublicIssueCard key={issue.id} issue={issue} fullIssue={lookup.get(issue.id)} />
              ))
            ) : (
              <Card>
                <CardContent className="p-6">
                  <div className="rounded-[20px] border border-dashed border-slate-300/80 bg-white/60 px-4 py-8 text-center text-sm text-slate-500">
                    表示できる注目イシューがまだありません。
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="news-column-title">カテゴリ別の話題</div>
                <div className="mt-1 text-sm text-slate-600">新着、政治、経済、IT、AI、SNS炎上などから探す</div>
              </div>
              <CalendarClock className="h-4 w-4 text-slate-500" />
            </div>
            {data.categorySections.map((section) => (
              <CategoryShelf key={section.category} category={section.category} issues={section.issues} />
            ))}
          </section>
        </div>

        <div className="space-y-4">
          <SidebarList
            title="一番割れている話題"
            icon={<Flame className="h-4 w-4 text-orange-600" />}
            items={data.splitIssues.map((issue) => ({
              href: `/issues/${issue.slug}`,
              label: issue.title,
              sublabel: issue.summary,
              value: `${issue.controversyScore}`,
            }))}
          />

          <SidebarList
            title="今日もっとも引用された論点"
            icon={<MessageSquareQuote className="h-4 w-4 text-slate-500" />}
            items={data.trendingStances.slice(0, 4).map((item, index) => ({
              href: `/issues/${item.issueSlug}`,
              label: item.stanceName,
              sublabel: item.issueTitle,
              value: `#${index + 1}`,
            }))}
          />

          <Card className="bg-[rgba(255,253,249,0.95)]">
            <CardHeader className="pb-3">
              <div className="news-column-title">新着トピック / おすすめ</div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="rounded-[18px] bg-slate-950 p-4 text-sm text-white">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-300">share-ready</div>
                <p className="mt-2 leading-6 text-slate-200">
                  共有したい論点だけを切り出して、引用・返信草案までそのままXへ持っていけます。
                </p>
                <div className="mt-4">
                  <Link href={user ? "/me/insights" : "/login"}>
                    <Button>{user ? "自己理解を見る" : "ログインして参加"}</Button>
                  </Link>
                </div>
              </div>
              {data.latestIssues.map((issue) => (
                <Link
                  key={issue.id}
                  href={`/issues/${issue.slug}`}
                  className="block rounded-[18px] border border-slate-200/70 bg-white/80 p-3 hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium leading-5">{issue.title}</span>
                    <TrendingUp className="h-4 w-4 shrink-0 text-emerald-700" />
                  </div>
                  <div className="mt-1 text-xs text-slate-500">更新 {issue.trend24h}% / ソース {issue.sourceCount}</div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
