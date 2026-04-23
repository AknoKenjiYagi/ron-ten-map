import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-3xl items-center px-4 py-10">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>イシューが見つかりません</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-slate-600">
          <p>URLが誤っているか、まだ取り込みが終わっていない可能性があります。</p>
          <Link href="/issues" className={cn(buttonVariants({ variant: "default" }))}>
            注目イシューへ戻る
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
