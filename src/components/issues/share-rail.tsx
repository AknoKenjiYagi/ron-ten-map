"use client";

import Link from "next/link";
import { Copy, Quote, Send, Sparkles, Megaphone } from "lucide-react";
import { useState } from "react";

import { ViralSnippetSelector } from "@/components/issues/viral-snippet-selector";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { ShareTarget } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ShareRail({
  issueShare,
  stanceShare,
  quoteShare,
  replyShare,
}: {
  issueShare: ShareTarget;
  stanceShare: ShareTarget;
  quoteShare: ShareTarget;
  replyShare: ShareTarget;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(issueShare.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="rounded-[24px] border border-slate-300/70 bg-[rgba(255,253,249,0.96)] p-4">
      <div className="mb-3 flex items-center justify-between editorial-divider">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Community tools</div>
          <div className="font-semibold text-slate-900">X 共有導線</div>
        </div>
        <Badge tone={issueShare.apiReady ? "accent" : "muted"}>{issueShare.apiReady ? "API Ready" : "Composer Fallback"}</Badge>
      </div>
      <div className="grid gap-2 pt-4">
        <Link href={issueShare.intentUrl} target="_blank" className={cn(buttonVariants({ variant: "default", size: "sm" }), "justify-start")}>
          <Megaphone className="mr-2 h-4 w-4" />
          issue 全体を共有
        </Link>
        <Link href={stanceShare.intentUrl} target="_blank" className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "justify-start")}>
          <Sparkles className="mr-2 h-4 w-4" />
          stance 単位を共有
        </Link>
        <Link href={quoteShare.intentUrl} target="_blank" className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "justify-start")}>
          <Quote className="mr-2 h-4 w-4" />
          元Xポストを引用
        </Link>
        <Link href={replyShare.composerUrl} target="_blank" className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "justify-start")}>
          <Send className="mr-2 h-4 w-4" />
          返信草案を開く
        </Link>
        <button type="button" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "justify-start")} onClick={() => void copy()}>
          <Copy className="mr-2 h-4 w-4" />
          {copied ? "コピー済み" : "共有文をコピー"}
        </button>
      </div>
      <div className="mt-4">
        <ViralSnippetSelector templates={issueShare.templates} />
      </div>
    </div>
  );
}
