"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { TrendSparkline } from "@/components/ui/trend-sparkline";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { IssueRecord } from "@/lib/types";

function trendSeries(issue: IssueRecord) {
  const base = Math.max(8, issue.metrics.hotIssueScore - 28);
  return [base, base + 5, base + 7, base + 12, issue.trend24h - 4, issue.trend24h];
}

export function WhyNowDrawer({ issue, label = "なぜ伸びてる？" }: { issue: IssueRecord; label?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setOpen((current) => !current)} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-8 px-0 text-xs text-slate-500")}>
        {label}
        <ChevronDown className={cn("ml-1 h-4 w-4 transition", open && "rotate-180")} />
      </button>
      {open ? (
        <div className="rounded-[20px] border border-slate-200 bg-white/85 p-4">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-[18px] bg-slate-950/[0.04] p-3 text-sm text-slate-700">
              <div className="text-xs uppercase tracking-[0.18em] text-slate-500">24h momentum</div>
              <TrendSparkline values={trendSeries(issue)} tone="heat" className="mt-2" />
              <div className="mt-2">24h増加率 {issue.trend24h}%</div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-[18px] bg-slate-950/[0.04] p-3">コメント速度 {Math.max(3, Math.round(issue.commentCount * 2.4))}/h</div>
              <div className="rounded-[18px] bg-slate-950/[0.04] p-3">引用比率 {issue.metrics.quoteShareRatio}</div>
              <div className="rounded-[18px] bg-slate-950/[0.04] p-3">返信深度 {issue.metrics.replyDepth}</div>
              <div className="rounded-[18px] bg-slate-950/[0.04] p-3">感情振れ幅 {issue.metrics.emotionSwing}</div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
