"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ResearchConsentRecord } from "@/lib/types";

export function ResearchConsentToggle({ consent }: { consent: ResearchConsentRecord }) {
  const [pending, setPending] = useState(false);
  const router = useRouter();

  const toggle = async () => {
    setPending(true);
    await fetch("/api/research/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optedIn: !consent.optedIn }),
    });
    setPending(false);
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>研究利用への同意</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-slate-700">
        <p>参加用データと研究用データは分離しています。研究用の集計・比較は opt-in 同意した回答のみを使います。</p>
        <div className="rounded-[20px] bg-white/80 p-4">
          現在の状態: <span className="font-medium">{consent.optedIn ? "同意済み" : "未同意"}</span>
        </div>
        <div className="flex justify-end">
          <Button variant={consent.optedIn ? "secondary" : "default"} disabled={pending} onClick={toggle}>
            {pending ? "更新中..." : consent.optedIn ? "研究利用をオフにする" : "研究利用に同意する"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
