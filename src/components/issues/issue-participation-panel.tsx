"use client";

import { useState } from "react";
import { Bookmark, MessageCircle, Reply, ThumbsDown, ThumbsUp } from "lucide-react";

import { LoginModal } from "@/components/auth/login-modal";
import { Button } from "@/components/ui/button";
import type { LoginMethod, SessionUser } from "@/lib/types";

export function IssueParticipationPanel({
  issueId,
  methods,
  user,
}: {
  issueId: string;
  methods: LoginMethod[];
  user: SessionUser | null;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const vote = async (stanceId: string, value: 1 | -1) => {
    setBusy(stanceId);
    await fetch("/api/stance-votes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ issueId, stanceId, value }),
    });
    setBusy(null);
  };

  if (!user) {
    return (
      <div className="flex flex-wrap gap-3">
        <LoginModal methods={methods} triggerLabel="スタンス表明" />
        <LoginModal methods={methods} triggerLabel="コメントする" />
        <LoginModal methods={methods} triggerLabel="保存する" />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary">
        <MessageCircle className="mr-2 h-4 w-4" />
        コメント
      </Button>
      <Button variant="secondary">
        <Reply className="mr-2 h-4 w-4" />
        返信
      </Button>
      <Button variant="secondary">
        <Bookmark className="mr-2 h-4 w-4" />
        保存
      </Button>
      <Button variant="secondary" disabled={Boolean(busy)} onClick={() => void vote("stance-1", 1)}>
        <ThumbsUp className="mr-2 h-4 w-4" />
        賛成寄り
      </Button>
      <Button variant="secondary" disabled={Boolean(busy)} onClick={() => void vote("stance-1", -1)}>
        <ThumbsDown className="mr-2 h-4 w-4" />
        反対寄り
      </Button>
    </div>
  );
}
