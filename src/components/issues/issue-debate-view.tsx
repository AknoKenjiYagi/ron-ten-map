"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IssueHeatMeter } from "@/components/ui/issue-heat-meter";
import { ProgressMeter } from "@/components/ui/progress-meter";
import { TrendSparkline } from "@/components/ui/trend-sparkline";
import { QuoteReadyCard } from "@/components/issues/quote-ready-card";
import { ShareRail } from "@/components/issues/share-rail";
import { SourcePreviewCard } from "@/components/issues/source-preview-card";
import { getShareProvider } from "@/lib/share/providers";
import type { IssueRecord } from "@/lib/types";

export function IssueDebateView({ issue }: { issue: IssueRecord }) {
  const [active, setActive] = useState(0);
  const activeStance = issue.stances[active] || issue.stances[0];
  const shareProvider = getShareProvider();
  const issueShare = shareProvider.buildIssueShare(issue);
  const stanceShare = shareProvider.buildStanceShare(issue, activeStance?.id || activeStance?.name || "stance-1");
  const quoteShare = shareProvider.buildQuoteShare(
    issue,
    issue.sources.find((source) => activeStance?.representativeSourceIds.includes(source.id))?.url,
  );
  const replyShare = shareProvider.buildReplyShare(issue, activeStance?.id || activeStance?.name || "stance-1");
  const distribution = issue.stances.map((stance) => stance.interestScore);
  const total = distribution.reduce((sum, value) => sum + value, 0) || 1;
  const stanceSupport = issue.stances.map((stance) => Math.round((stance.interestScore / total) * 100));
  const trend = [issue.metrics.hotIssueScore - 16, issue.metrics.hotIssueScore - 9, issue.metrics.hotIssueScore - 3, issue.trend24h - 3, issue.trend24h];

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <Card className="issue-map-grid overflow-hidden border-slate-300/70 bg-[rgba(255,253,249,0.97)]">
          <CardHeader className="pb-4">
            <div className="flex flex-wrap items-start justify-between gap-4 editorial-divider">
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">debate feature / first view</p>
                <CardTitle className="text-3xl leading-tight lg:text-[2.4rem]">{issue.title}</CardTitle>
              </div>
              <div className="flex items-center gap-4">
                <Badge tone="danger">議論スコア {issue.controversyScore}</Badge>
                <IssueHeatMeter value={issue.metrics.hotIssueScore} label="viral" />
              </div>
            </div>
            <div className="grid gap-4 pt-4 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div className="space-y-3">
                <p className="max-w-4xl text-sm leading-7 text-slate-700">{issue.backgroundSummary}</p>
                <div className="flex flex-wrap gap-2">
                  {issue.tags.map((tag) => (
                    <Badge key={tag} tone="muted">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="rounded-[22px] border border-slate-200/80 bg-white/82 p-4">
                <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-slate-500">
                  <span>賛否分布</span>
                  <span>trend speed +{issue.trend24h}%</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {stanceSupport.map((value, index) => (
                    <ProgressMeter
                      key={`${issue.id}-first-${index}`}
                      value={value}
                      tone={index === 0 ? "danger" : index === 1 ? "accent" : "neutral"}
                      className="h-2.5"
                    />
                  ))}
                </div>
                <TrendSparkline values={trend} tone="heat" className="mt-3" />
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-[16px] bg-slate-950/[0.04] px-3 py-3">
                    <div className="text-lg font-semibold text-slate-900">{issue.sourceCount}</div>
                    <div className="text-[11px] text-slate-500">関連ソース</div>
                  </div>
                  <div className="rounded-[16px] bg-slate-950/[0.04] px-3 py-3">
                    <div className="text-lg font-semibold text-slate-900">{issue.commentCount}</div>
                    <div className="text-[11px] text-slate-500">コメント</div>
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 md:grid-cols-3">
              {issue.stances.map((stance, index) => (
                <button
                  key={stance.name}
                  type="button"
                  onClick={() => setActive(index)}
                  className={`rounded-[20px] border p-4 text-left transition ${
                    index === active
                      ? "border-slate-900 bg-white shadow-[0_10px_24px_rgba(15,23,42,0.06)]"
                      : "border-slate-200/80 bg-white/72 hover:bg-white"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <Badge tone={index === active ? "accent" : "muted"}>{stance.direction}</Badge>
                    <span className="text-xs text-slate-500">{stance.interestScore}</span>
                  </div>
                  <h3 className="font-sans text-base font-semibold leading-6">{stance.name}</h3>
                  <p className="mt-1 text-sm leading-5 text-slate-600">{stance.summary}</p>
                </button>
              ))}
            </div>

            {activeStance ? (
              <div className="grid gap-4 rounded-[24px] border border-slate-200/80 bg-white/88 p-4 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between editorial-divider">
                    <div>
                      <h4 className="font-sans text-xl font-semibold">{activeStance.name}</h4>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">1行で言うと</p>
                    </div>
                    <Badge tone="accent">支持率 {Math.round((activeStance.interestScore / total) * 100)}%</Badge>
                  </div>
                  <p className="pt-4 text-sm leading-7 text-slate-700">{activeStance.summary}</p>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-[18px] bg-slate-950/[0.04] p-3 text-sm">
                      <div className="mb-2 text-xs uppercase tracking-[0.18em] text-slate-500">反対スタンス</div>
                      <div>{issue.stances.find((stance) => activeStance.counterStanceIds?.includes(stance.id || ""))?.name ?? "別視点"}</div>
                    </div>
                    <div className="rounded-[18px] bg-slate-950/[0.04] p-3 text-sm">
                      <div className="mb-2 text-xs uppercase tracking-[0.18em] text-slate-500">支持層イメージ</div>
                      <div>{issue.interestAngles.slice(0, 2).map((angle) => angle.name).join(" / ")}</div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {activeStance.arguments.map((argument) => (
                      <div key={argument} className="rounded-[18px] bg-slate-950/[0.04] px-4 py-3 text-sm leading-6">
                        {argument}
                      </div>
                    ))}
                  </div>
                  <QuoteReadyCard
                    title={activeStance.name}
                    summary={activeStance.summary}
                    supportLabel={`${Math.round((activeStance.interestScore / total) * 100)}%支持`}
                    counterLabel={issue.stances.find((stance) => activeStance.counterStanceIds?.includes(stance.id || ""))?.name}
                    quote={issue.sources.find((source) => activeStance.representativeSourceIds.includes(source.id))?.excerpt}
                    share={stanceShare}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between editorial-divider">
                    <h4 className="font-sans text-lg font-semibold">代表引用 / source</h4>
                    <Badge tone="muted">quote-ready</Badge>
                  </div>
                  <div className="space-y-3 pt-4">
                    {issue.sources
                      .filter((source) => activeStance.representativeSourceIds.includes(source.id))
                      .map((source) => <SourcePreviewCard key={source.id} issue={issue} source={source} />)}
                  </div>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <ShareRail issueShare={issueShare} stanceShare={stanceShare} quoteShare={quoteShare} replyShare={replyShare} />
        <Card className="border-slate-300/70 bg-[rgba(255,253,249,0.96)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">関心タグ別ランキング</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {issue.interestAngles.map((angle, index) => (
              <div key={angle.name} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-sans text-lg">{index + 1}</span>
                    <span>{angle.name}</span>
                  </div>
                  <span className="text-slate-600">{angle.score}</span>
                </div>
                <ProgressMeter value={angle.score} tone={index === 0 ? "danger" : "accent"} />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="border-slate-300/70 bg-[rgba(255,253,249,0.96)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">共有に使える一文</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0 text-sm leading-6 text-slate-600">
            <div className="rounded-[20px] bg-slate-950/[0.04] p-4">
              <p className="font-medium text-slate-900">issue 全体</p>
              <p className="mt-2">{issueShare.text}</p>
            </div>
            <div className="rounded-[20px] bg-slate-950/[0.04] p-4">
              <p className="font-medium text-slate-900">stance 単位</p>
              <p className="mt-2">{stanceShare.text}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
