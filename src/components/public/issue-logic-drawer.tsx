"use client";

import { useState } from "react";
import { ChevronDown, SearchCode } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { IssueRecord } from "@/lib/types";

export function IssueLogicDrawer({ issue, buttonLabel = "ロジックを見る" }: { issue: IssueRecord; buttonLabel?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-3">
      <Button variant="secondary" onClick={() => setOpen((current) => !current)}>
        <SearchCode className="mr-2 h-4 w-4" />
        {buttonLabel}
        <ChevronDown className={`ml-2 h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
      </Button>
      {open ? (
        <Card>
          <CardContent className="space-y-4 p-5 text-sm text-slate-700">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-[22px] bg-white/80 p-4">直近24hのX関連投稿数: {issue.metrics.xPostCount24h}</div>
              <div className="rounded-[22px] bg-white/80 p-4">関連ニュース件数: {issue.metrics.newsArticleCount}</div>
              <div className="rounded-[22px] bg-white/80 p-4">返信スレッド数: {issue.metrics.replyThreadCount}</div>
              <div className="rounded-[22px] bg-white/80 p-4">スタンス分散度: {issue.metrics.stanceEntropy}</div>
              <div className="rounded-[22px] bg-white/80 p-4">感情の振れ幅: {issue.metrics.emotionSwing}</div>
              <div className="rounded-[22px] bg-white/80 p-4">急上昇率: {issue.metrics.recencySpike}</div>
            </div>
            <div>
              <div className="mb-2 font-medium">スコア内訳</div>
              <div className="flex flex-wrap gap-2">
                {issue.metrics.scoreBreakdown.map((item) => (
                  <Badge key={item.label} tone="muted">
                    {item.label}: {item.value}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 font-medium">代表キーワード</div>
              <div className="flex flex-wrap gap-2">
                {issue.metrics.representativeKeywords.map((keyword) => (
                  <Badge key={keyword} tone="accent">
                    {keyword}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <div className="mb-2 font-medium">生成した検索クエリ</div>
                <div className="space-y-2">
                  {issue.metrics.generatedQueries.map((query) => (
                    <div key={query} className="rounded-[20px] bg-slate-950/[0.04] p-3">
                      {query}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-2 font-medium">この論点のソース起点</div>
                <div className="space-y-2">
                  {issue.metrics.sourceOrigins.map((origin) => (
                    <div key={origin} className="rounded-[20px] bg-slate-950/[0.04] p-3 break-all">
                      {origin}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
