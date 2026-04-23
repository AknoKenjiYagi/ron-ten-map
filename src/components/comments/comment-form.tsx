"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { LoginMethod } from "@/lib/types";
import { LoginModal } from "@/components/auth/login-modal";

export function CommentForm({
  issueId,
  canParticipate = true,
  loginMethods = [],
}: {
  issueId: string;
  canParticipate?: boolean;
  loginMethods?: LoginMethod[];
}) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError("");

    const response = await fetch("/api/comments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ issueId, content }),
    });

    const data = (await response.json()) as { error?: string };
    setPending(false);

    if (!response.ok) {
      setError(data.error || "コメント投稿に失敗しました。");
      return;
    }

    setContent("");
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>匿名でコメントする</CardTitle>
      </CardHeader>
      <CardContent>
        {!canParticipate ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">閲覧は公開ですが、コメント参加はログインが必要です。</p>
            <LoginModal methods={loginMethods} triggerLabel="議論に参加するにはXまたはLINEでログイン" />
          </div>
        ) : (
        <form className="space-y-4" onSubmit={onSubmit}>
          <Textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="どの論点が気になったか、懸念点や代替案を書く"
          />
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-slate-500">公開面では匿名ハンドル表示。NGワードとレート制限あり。</p>
            <Button disabled={pending}>{pending ? "投稿中..." : "投稿する"}</Button>
          </div>
        </form>
        )}
      </CardContent>
    </Card>
  );
}
