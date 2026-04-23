"use client";

import Link from "next/link";
import { ArrowUpRight, MessageSquareQuote, MessagesSquare, TrendingUp } from "lucide-react";
import { useState } from "react";

import { WhyNowDrawer } from "@/components/public/why-now-drawer";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IssueHeatMeter } from "@/components/ui/issue-heat-meter";
import { ProgressMeter } from "@/components/ui/progress-meter";
import { TrendSparkline } from "@/components/ui/trend-sparkline";
import { getShareProvider } from "@/lib/share/providers";
import type { IssueRecord, IssueSummary } from "@/lib/types";
import { cn, formatRelativeLabel } from "@/lib/utils";

function distribution(issue: IssueSummary) {
  const values = issue.representativeStances.map((stance) => stance.interestScore);
  const total = values.reduce((sum, value) => sum + value, 0) || 1;
  return values.map((value) => Math.round((value / total) * 100));
}

function sparkline(issue: IssueSummary) {
  const base = Math.max(10, issue.hotIssueScore - 25);
  return [base, base + 3, base + 7, issue.trend24h - 7, issue.trend24h];
}

export function PublicIssueCard({
  issue,
  fullIssue,
}: {
  issue: IssueSummary;
  fullIssue?: IssueRecord;
}) {
  const [showWhy, setShowWhy] = useState(false);
  const share = fullIssue ? getShareProvider().buildIssueShare(fullIssue) : null;
  const stanceHook =
    fullIssue?.keyQuestions[0] ||
    fullIssue?.stances[0]?.summary ||
    issue.summary;
  const commentVelocity = Math.max(4, issue.commentCount * 3);
  const support = distribution(issue);

  return (
    <Card className="h-full overflow-hidden border-slate-300/70 bg-[rgba(255,253,249,0.96)]">
      <CardHeader className="gap-4 pb-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 pb-3">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">hot issue</p>
              <span className="rounded-full bg-emerald-500/12 px-2 py-1 text-[11px] font-medium text-emerald-700">
                24h +{issue.trend24h}%
              </span>
              <span className="rounded-full bg-slate-950/6 px-2 py-1 text-[11px] font-medium text-slate-600">
                {commentVelocity}/h comments
              </span>
            </div>
            <CardTitle className="text-[1.22rem] leading-7 sm:text-[1.32rem]">{issue.title}</CardTitle>
            <p className="mt-2 text-sm leading-6 text-slate-700">{issue.summary}</p>
          </div>
          <IssueHeatMeter value={issue.hotIssueScore} label="heat" />
        </div>
        <div className="rounded-[20px] bg-slate-950/[0.035] px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">論点フック</div>
          <div className="mt-2 text-sm font-medium leading-6 text-slate-900">{stanceHook}</div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <div className="flex flex-wrap gap-2">
          {issue.tags.map((tag) => (
            <Badge key={tag} tone="muted">
              {tag}
            </Badge>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          <div className="rounded-[18px] border border-slate-200/80 bg-white/70 p-3 text-sm">
            <div className="font-medium">{issue.stanceCount}</div>
            <div className="text-[11px] text-slate-500">論点数</div>
          </div>
          <div className="rounded-[18px] border border-slate-200/80 bg-white/70 p-3 text-sm">
            <div className="font-medium">{issue.controversyScore}</div>
            <div className="text-[11px] text-slate-500">議論スコア</div>
          </div>
          <div className="rounded-[18px] border border-slate-200/80 bg-white/70 p-3 text-sm">
            <div className="font-medium">+{issue.trend24h}%</div>
            <div className="text-[11px] text-slate-500">24h増加率</div>
          </div>
          <div className="rounded-[18px] border border-slate-200/80 bg-white/70 p-3 text-sm">
            <div className="font-medium">{issue.sourceCount}</div>
            <div className="text-[11px] text-slate-500">ソース数</div>
          </div>
          <div className="rounded-[18px] border border-slate-200/80 bg-white/70 p-3 text-sm">
            <div className="font-medium">{commentVelocity}/h</div>
            <div className="text-[11px] text-slate-500">コメント速度</div>
          </div>
        </div>
        <div className="rounded-[18px] bg-slate-950/[0.04] p-3">
          <div className="mb-2 flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.18em] text-slate-500">
            <span>賛否分布</span>
            <span>share potential {issue.sharePotential}</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {support.map((value, index) => (
              <ProgressMeter
                key={`${issue.id}-${index}`}
                value={value}
                tone={index === 0 ? "danger" : index === 1 ? "accent" : "neutral"}
                className="h-2"
              />
            ))}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-slate-500">
            {issue.representativeStances.slice(0, 3).map((stance, index) => (
              <div key={stance.id} className="truncate">
                {stance.direction} {support[index] ?? 0}%
              </div>
            ))}
          </div>
          <TrendSparkline values={sparkline(issue)} tone="heat" className="mt-3" />
        </div>
        <div className="space-y-1.5">
          {issue.representativeStances.map((stance, index) => (
            <div key={stance.id} className="flex items-center justify-between gap-3 rounded-[16px] bg-slate-950/[0.04] px-3 py-2.5 text-sm">
              <div className="flex min-w-0 items-center gap-2">
                <MessageSquareQuote className="h-4 w-4 text-slate-500" />
                <span className="truncate">{stance.name}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-slate-500">{support[index] ?? 0}%</span>
                <Badge tone="muted">
                  {stance.direction} {stance.interestScore}
                </Badge>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>更新 {formatRelativeLabel(issue.lastActivityAt)}</span>
          <span className="inline-flex items-center gap-1">
            <TrendingUp className="h-4 w-4" />
            伸び中
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
            onClick={() => setShowWhy((current) => !current)}
            aria-expanded={showWhy}
          >
            なぜ伸びてる？
          </button>
          <Link
            href={share?.intentUrl || `https://twitter.com/intent/tweet?text=${encodeURIComponent(issue.title)}`}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
          >
            <MessagesSquare className="mr-2 h-4 w-4" />
            X共有
          </Link>
          <Link href={`/issues/${issue.slug}`} className={cn(buttonVariants({ variant: "default", size: "sm" }))}>
            詳しく見る
            <ArrowUpRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
        {showWhy && fullIssue ? <WhyNowDrawer issue={fullIssue} label="閉じる" /> : null}
      </CardContent>
    </Card>
  );
}
