"use client";

import { Activity, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LiveIssueDetail } from "@/lib/types";

export function LiveIssuePanel({ issueId }: { issueId: string }) {
  const [detail, setDetail] = useState<LiveIssueDetail | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const response = await fetch(`/api/live/issues/${issueId}`, { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as LiveIssueDetail;
      if (active) setDetail(data);
    };

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 25000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [issueId]);

  if (!detail) {
    return (
      <Card>
        <CardContent className="p-5 text-sm text-slate-500">live metrics を読み込み中です。</CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-300/70 bg-[rgba(255,253,249,0.96)]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-lg">ライブ更新</CardTitle>
          <Badge tone={detail.updateState === "live" ? "accent" : "muted"}>{detail.updateState}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-0 text-sm text-slate-700">
        <div className="flex flex-wrap items-center gap-4 text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-4 w-4" />
            最終更新 {new Date(detail.lastSyncedAt).toLocaleTimeString("ja-JP")}
          </span>
          <span className="inline-flex items-center gap-1">
            <Activity className="h-4 w-4" />
            hot {detail.issue.metrics.hotIssueScore}
          </span>
        </div>
        <div className="grid gap-2 md:grid-cols-3">
          <div className="rounded-[18px] bg-white/80 p-3">X投稿 {detail.issue.metrics.xPostCount24h}</div>
          <div className="rounded-[18px] bg-white/80 p-3">返信 {detail.issue.metrics.replyThreadCount}</div>
          <div className="rounded-[18px] bg-white/80 p-3">unique authors {detail.issue.metrics.uniqueAuthors}</div>
        </div>
        <div className="space-y-2">
          {detail.whyNow.map((item) => (
            <div key={item} className="rounded-[16px] bg-slate-950/[0.04] px-4 py-3">
              {item}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
