import Link from "next/link";
import { MessageCircleReply, Quote, Repeat2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { ShareTarget } from "@/lib/types";
import { cn } from "@/lib/utils";

export function QuoteReadyCard({
  title,
  summary,
  supportLabel,
  counterLabel,
  quote,
  share,
}: {
  title: string;
  summary: string;
  supportLabel: string;
  counterLabel?: string;
  quote?: string;
  share: ShareTarget;
}) {
  return (
    <div className="rounded-[24px] border border-slate-300/70 bg-[rgba(255,253,249,0.96)] p-4">
      <div className="mb-3 flex items-center justify-between gap-3 editorial-divider">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-slate-500">quote-ready unit</div>
          <div className="font-semibold text-slate-900">{title}</div>
        </div>
        <Badge tone="accent">{supportLabel}</Badge>
      </div>
      <div className="pt-4">
        <p className="text-sm leading-6 text-slate-700">{summary}</p>
      </div>
      {counterLabel ? <div className="mt-3 text-xs text-slate-500">反対スタンス: {counterLabel}</div> : null}
      {quote ? (
        <div className="mt-3 rounded-[18px] bg-slate-950/[0.045] p-3 text-sm leading-6 text-slate-700">
          <Quote className="mb-2 h-4 w-4 text-slate-400" />
          {quote}
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={share.intentUrl} target="_blank" className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}>
          <Repeat2 className="mr-2 h-4 w-4" />
          Xでこの論点を共有
        </Link>
        <Link href={share.composerUrl} target="_blank" className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}>
          <MessageCircleReply className="mr-2 h-4 w-4" />
          返信草案を開く
        </Link>
      </div>
    </div>
  );
}
