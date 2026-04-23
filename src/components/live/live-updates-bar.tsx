"use client";

import Link from "next/link";
import { Activity, RefreshCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { LiveIssueSummary } from "@/lib/types";

export function LiveUpdatesBar({ category }: { category?: string }) {
  const [issues, setIssues] = useState<LiveIssueSummary[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const query = category ? `?category=${encodeURIComponent(category)}` : "";
      const response = await fetch(`/api/live/issues${query}`, { cache: "no-store" });
      const data = await response.json();
      setIssues(data.issues ?? []);
      setUpdatedAt(data.generatedAt ?? new Date().toISOString());
    } finally {
      setBusy(false);
    }
  }, [category]);

  useEffect(() => {
    const initial = window.setTimeout(() => {
      void load();
    }, 0);
    const timer = window.setInterval(() => {
      void load();
    }, 25000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  return (
    <div className="rounded-[22px] border border-slate-300/70 bg-[rgba(255,253,249,0.96)] px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <Activity className="h-4 w-4 text-emerald-700" />
          <span className="font-medium text-slate-900">更新中の話題</span>
          <span className="text-slate-500">最終反映 {updatedAt ? new Date(updatedAt).toLocaleTimeString("ja-JP") : "--:--:--"}</span>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void load()} disabled={busy}>
          <RefreshCcw className="mr-2 h-4 w-4" />
          {busy ? "更新中..." : "再取得"}
        </Button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {issues.slice(0, 4).map((issue) => (
          <Link
            key={issue.id}
            href={`/issues/${issue.slug}`}
            className="inline-flex max-w-full items-center gap-2 rounded-full bg-white px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-200/90 hover:bg-slate-50"
          >
            <Badge tone={issue.updateState === "live" ? "accent" : "muted"}>{issue.updateState}</Badge>
            <span className="truncate">{issue.title}</span>
            <span className="text-emerald-700">+{issue.trend24h}%</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
