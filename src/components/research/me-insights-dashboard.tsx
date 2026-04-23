import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressMeter } from "@/components/ui/progress-meter";
import type { UserInsightsData } from "@/lib/types";

export function MeInsightsDashboard({ data }: { data: UserInsightsData }) {
  return (
    <div className="space-y-6">
      <div className="rounded-[24px] bg-amber-50 px-4 py-3 text-sm text-amber-900">{data.disclosure}</div>
      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>論点DNA</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.fingerprint.dna.map((axis) => (
              <div key={axis.axis} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>{axis.axis}</span>
                  <span>{axis.score}</span>
                </div>
                <ProgressMeter value={axis.score} />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>全体平均との差</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.comparisons.map((item) => (
              <div key={item.id} className="rounded-[20px] bg-white/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-medium">{item.label}</div>
                  <Badge tone={item.delta >= 0 ? "accent" : "danger"}>{item.delta >= 0 ? `+${item.delta}` : item.delta}</Badge>
                </div>
                <div className="mt-2 text-sm text-slate-600">
                  あなた {item.userScore} / 全体 {item.benchmarkScore}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>同属性比較</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.segmentComparisons.map((segment) => (
              <div key={segment.segment} className="rounded-[20px] bg-white/80 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{segment.segment}</span>
                  <Badge tone="muted">n={segment.sampleSize}</Badge>
                </div>
                <div className="mt-2 text-slate-600">近さスコア {segment.matchScore}</div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>回答の時間変化</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.timeline.map((point) => (
              <div key={point.period} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>{point.period}</span>
                  <span>{point.score}</span>
                </div>
                <ProgressMeter value={point.score} tone="neutral" />
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>よく反応するカテゴリ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.categoryAffinity.map((item) => (
              <div key={item.category} className="flex items-center justify-between rounded-[18px] bg-white/80 px-4 py-3 text-sm">
                <span>{item.category}</span>
                <Badge tone="accent">{item.score}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>近い回答者クラスタ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.peerClusters.map((cluster) => (
              <div key={cluster.label} className="rounded-[20px] bg-white/80 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{cluster.label}</span>
                  <Badge tone="muted">n={cluster.sampleSize}</Badge>
                </div>
                <div className="mt-2 text-slate-600">類似度 {cluster.similarity}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
