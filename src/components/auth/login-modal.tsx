"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LoginMethod } from "@/lib/types";

export function LoginModal({
  methods,
  triggerLabel,
  title = "議論に参加するにはログインが必要です",
}: {
  methods: LoginMethod[];
  triggerLabel: string;
  title?: string;
}) {
  const [open, setOpen] = useState(false);

  const handleSignIn = async (method: LoginMethod) => {
    if (method.id === "mock") {
      await signIn("credentials", {
        name: "Demo User",
        email: "user@example.com",
        role: "USER",
        callbackUrl: window.location.href,
      });
      return;
    }

    await signIn(method.id === "x" ? "twitter" : "line", { callbackUrl: window.location.href });
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <Card className="w-full max-w-xl">
            <CardHeader className="flex-row items-start justify-between">
              <div>
                <CardTitle>{title}</CardTitle>
                <p className="mt-2 text-sm text-slate-600">X または LINE でログインすると、スタンス表明・コメント・保存ができます。</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </CardHeader>
            <CardContent className="space-y-3">
              {methods
                .filter((method) => method.enabled)
                .map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => void handleSignIn(method)}
                    className="flex w-full items-start justify-between rounded-[24px] border border-slate-200 bg-white px-4 py-4 text-left hover:border-teal-700"
                  >
                    <div>
                      <div className="font-medium text-slate-900">{method.label}</div>
                      <div className="mt-1 text-sm text-slate-500">{method.description}</div>
                    </div>
                    <span className="text-xs text-slate-400">{method.type}</span>
                  </button>
                ))}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </>
  );
}
