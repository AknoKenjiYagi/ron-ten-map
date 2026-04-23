import { Flag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CommentRecord } from "@/lib/types";
import { formatRelativeLabel } from "@/lib/utils";

export function CommentList({ comments }: { comments: CommentRecord[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>匿名コメント</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {comments.length ? (
          comments.map((comment) => (
            <div key={comment.id} className="rounded-[24px] bg-white/80 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Badge tone="muted">{comment.anonymousHandle}</Badge>
                  {comment.status === "FLAGGED" ? <Badge tone="danger">要確認</Badge> : null}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Flag className="h-3.5 w-3.5" />
                  通報 {comment.reportCount}
                </div>
              </div>
              <p className="text-sm leading-7 text-slate-700">{comment.content}</p>
              <div className="mt-3 text-xs text-slate-500">{formatRelativeLabel(comment.createdAt)}</div>
            </div>
          ))
        ) : (
          <div className="rounded-[24px] border border-dashed border-slate-300 p-6 text-sm text-slate-500">
            まだコメントはありません。最初の論点メモを書けます。
          </div>
        )}
      </CardContent>
    </Card>
  );
}
