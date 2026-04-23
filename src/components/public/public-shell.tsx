import Link from "next/link";
import { BellDot, Search } from "lucide-react";

import { MobileDock } from "@/components/public/mobile-dock";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { LoginMethod, SessionUser } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PublicShell({
  children,
  user,
  methods,
}: {
  children: React.ReactNode;
  user: SessionUser | null;
  methods: LoginMethod[];
}) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col gap-4 px-3 py-3 lg:px-6 lg:py-5">
      <header className="glass-panel sticky top-3 z-20 rounded-[22px] border-slate-300/70 px-4 py-3 lg:top-4 lg:px-5 lg:py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link href="/" className="font-sans text-2xl font-semibold tracking-tight text-slate-950 lg:text-[2rem]">
                炎上中
              </Link>
              <Badge tone="accent" className="hidden sm:inline-flex">news x community</Badge>
            </div>
            <div className="flex items-center gap-2 lg:hidden">
              <Link
                href="/search"
                aria-label="検索ページを開く"
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/90 text-slate-700 ring-1 ring-slate-200/90"
              >
                <Search className="h-4 w-4" />
              </Link>
              <Link
                href={user ? "/mypage" : "/login"}
                aria-label={user ? "マイページを開く" : "ログインページを開く"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/90 text-slate-700 ring-1 ring-slate-200/90"
              >
                <BellDot className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <nav className="hidden flex-wrap items-center gap-1 lg:flex">
            <Link href="/" className="rounded-2xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white/75">
              トップ
            </Link>
            <Link href="/issues" className="rounded-2xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white/75">
              イシュー一覧
            </Link>
            <Link href="/search" className="rounded-2xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white/75">
              検索
            </Link>
            {user ? (
              <>
                <Link href="/mypage" className="rounded-2xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white/75">
                  マイページ
                </Link>
                <Link href="/submit" className={cn(buttonVariants({ variant: "default", size: "sm" }))}>
                  話題を投入
                </Link>
              </>
            ) : (
              <>
                {methods
                  .filter((method) => method.enabled && method.id !== "mock")
                  .slice(0, 2)
                  .map((method) => (
                    <Badge key={method.id} tone="muted">
                      {method.label}
                    </Badge>
                  ))}
                <Link href="/login">
                  <Button size="sm">ログインして参加</Button>
                </Link>
              </>
            )}
          </nav>
          <div className="grid grid-cols-[1fr_auto] gap-2 lg:hidden">
            <Link
              href="/search"
              className="inline-flex items-center rounded-2xl border border-slate-200/70 bg-white/90 px-3 py-2 text-sm text-slate-500"
            >
              <Search className="mr-2 h-4 w-4" />
              記事や論点を検索
            </Link>
            <Link href={user ? "/submit" : "/login"} className={cn(buttonVariants({ variant: "default", size: "sm" }), "h-full")}>
              {user ? "投稿" : "参加"}
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1 pb-24 lg:pb-0">{children}</main>
      <MobileDock user={user} />
    </div>
  );
}
