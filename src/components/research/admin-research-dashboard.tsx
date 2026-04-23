"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressMeter } from "@/components/ui/progress-meter";
import type { AdminResearchData } from "@/lib/types";

export function AdminResearchDashboard({ data }: { data: AdminResearchData }) {
  const [busy, setBusy] = useState(false);

  const exportCsv = async () => {
    setBusy(true);
    const response = await fetch("/api/admin/research/export");
    const csv = await response.text();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "research-aggregate.csv";
    link.click();
    URL.revokeObjectURL(url);
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[24px] bg-amber-50 px-4 py-3 text-sm text-amber-900">
        {data.disclosure} 表示閾値: n &gt;= {data.visibleThreshold}
      </div>

      <div className="flex justify-end">
        <Button onClick={exportCsv} disabled={busy}>
          {busy ? "エクスポート中..." : "CSVエクスポート（集計のみ）"}
        </Button>
      </div>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>属性別クロス集計</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.crossTabs.map((table) => (
              <div key={table.attribute} className="space-y-3">
                <div className="font-medium">{table.attribute}</div>
                {table.segments.map((segment) => (
                  <div key={segment.label} className="rounded-[20px] bg-white/80 p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span>{segment.label}</span>
                      <Badge tone="muted">n={segment.sampleSize}</Badge>
                    </div>
                    <div className="mt-2 text-slate-600">stance lean: {segment.stanceLean}</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {segment.hotCategories.map((category) => (
                        <Badge key={category} tone="accent">
                          {category}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>セグメント別 stance 比較</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.segmentSnapshots.map((snapshot) => (
              <div key={snapshot.id} className="rounded-[20px] bg-white/80 p-4 text-sm">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-medium">{snapshot.segmentName}</span>
                  <Badge tone="muted">n={snapshot.sampleSize}</Badge>
                </div>
                <div className="space-y-3">
                  {snapshot.stanceDistribution.map((stance) => (
                    <div key={stance.stanceId} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span>{stance.label}</span>
                        <span>{stance.score}</span>
                      </div>
                      <ProgressMeter value={stance.score} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>コメント要約</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.commentSummaries.map((item) => (
              <div key={item.segment} className="rounded-[20px] bg-white/80 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{item.segment}</span>
                  <Badge tone="muted">n={item.sampleSize}</Badge>
                </div>
                <p className="mt-2 text-slate-600">{item.summary}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>論点別ヒートマップ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.heatmap.map((cell) => (
              <div key={`${cell.topic}-${cell.segment}`} className="flex items-center justify-between rounded-[18px] bg-white/80 px-4 py-3 text-sm">
                <div>
                  <div className="font-medium">{cell.topic}</div>
                  <div className="text-slate-500">{cell.segment}</div>
                </div>
                <Badge tone={cell.value >= 70 ? "danger" : "accent"}>{cell.value}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>時系列トレンド</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.trends.map((trend) => (
            <div key={trend.period} className="rounded-[20px] bg-white/80 p-4 text-sm">
              <div className="mb-3 font-medium">{trend.period}</div>
              <div className="grid gap-3 md:grid-cols-2">
                {trend.segments.map((segment) => (
                  <div key={segment.segment} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span>{segment.segment}</span>
                      <span>{segment.value}</span>
                    </div>
                    <ProgressMeter value={segment.value} tone="neutral" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
