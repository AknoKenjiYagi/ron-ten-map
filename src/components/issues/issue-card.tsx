import Link from "next/link";
import { Flame, MessageCircleMore, Shapes, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressMeter } from "@/components/ui/progress-meter";
import type { IssueSummary } from "@/lib/types";
import { cn, formatRelativeLabel } from "@/lib/utils";

export function IssueCard({ issue }: { issue: IssueSummary }) {
  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.24em] text-slate-500">Hot issue</p>
            <CardTitle className="text-2xl">{issue.title}</CardTitle>
          </div>
          <Badge tone={issue.controversyScore >= 75 ? "danger" : "accent"}>議論 {issue.controversyScore}</Badge>
        </div>
        <p className="text-sm leading-7 text-slate-600">{issue.summary}</p>
        <div className="flex flex-wrap gap-2">
          {issue.tags.map((tag) => (
            <Badge key={tag} tone="muted">
              {tag}
            </Badge>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-3 text-sm text-slate-600 md:grid-cols-4">
          <div className="rounded-3xl bg-white/75 p-4">
            <Flame className="mb-2 h-4 w-4 text-orange-600" />
            <div className="font-medium text-slate-900">{issue.controversyScore}</div>
            <div>炎上/議論</div>
          </div>
          <div className="rounded-3xl bg-white/75 p-4">
            <Shapes className="mb-2 h-4 w-4 text-teal-700" />
            <div className="font-medium text-slate-900">{issue.stanceCount}</div>
            <div>主な論点</div>
          </div>
          <div className="rounded-3xl bg-white/75 p-4">
            <TrendingUp className="mb-2 h-4 w-4 text-indigo-700" />
            <div className="font-medium text-slate-900">{issue.sourceCount}</div>
            <div>関連ソース</div>
          </div>
          <div className="rounded-3xl bg-white/75 p-4">
            <MessageCircleMore className="mb-2 h-4 w-4 text-slate-700" />
            <div className="font-medium text-slate-900">{issue.commentCount}</div>
            <div>コメント</div>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>拡散ポテンシャル</span>
            <span>{issue.sharePotential}</span>
          </div>
          <ProgressMeter value={issue.sharePotential} tone="danger" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">更新 {formatRelativeLabel(issue.lastActivityAt)}</span>
          <Link href={`/issues/${issue.slug}`} className={cn(buttonVariants({ variant: "default" }))}>
            詳しく見る
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
