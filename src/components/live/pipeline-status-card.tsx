"use client";

import { RefreshCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PipelineStatusRecord } from "@/lib/types";

export function PipelineStatusCard({ canReplay = false }: { canReplay?: boolean }) {
  const [status, setStatus] = useState<PipelineStatusRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch("/api/pipeline/status", { cache: "no-store" });
    const data = (await response.json()) as PipelineStatusRecord;
    setStatus(data);
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 30000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  const replay = async () => {
    setBusy(true);
    await fetch("/api/pipeline/replay-demo", { method: "POST" });
    await load();
    setBusy(false);
  };

  if (!status) {
    return (
      <Card>
        <CardContent className="p-5 text-sm text-slate-500">pipeline status を読み込み中です。</CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-300/70 bg-[rgba(255,253,249,0.96)]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-lg">Pipeline Status</CardTitle>
          <Badge tone={status.mode === "live" ? "accent" : "muted"}>{status.mode}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-0 text-sm text-slate-700">
        <div className="grid gap-2 md:grid-cols-4">
          <div className="rounded-[18px] bg-white/80 p-3">poll {status.pollSeconds}s</div>
          <div className="rounded-[18px] bg-white/80 p-3">topics {status.candidateTopics.length}</div>
          <div className="rounded-[18px] bg-white/80 p-3">usage {status.usage.currentUsage}</div>
          <div className="rounded-[18px] bg-white/80 p-3">{status.usage.softLimited ? "soft-limited" : "healthy"}</div>
        </div>
        <div className="space-y-2">
          {status.candidateTopics.slice(0, 3).map((topic) => (
            <div key={topic.id} className="flex items-center justify-between rounded-[16px] bg-slate-950/[0.04] px-4 py-3">
              <div>
                <div className="font-medium">{topic.normalizedLabel}</div>
                <div className="text-xs text-slate-500">{topic.query}</div>
              </div>
              <Badge tone={topic.status === "hot" ? "danger" : "muted"}>{topic.status}</Badge>
            </div>
          ))}
        </div>
        {canReplay ? (
          <Button variant="secondary" size="sm" onClick={() => void replay()} disabled={busy}>
            <RefreshCcw className="mr-2 h-4 w-4" />
            {busy ? "反映中..." : "mock replay"}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
