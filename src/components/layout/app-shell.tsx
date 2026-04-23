"use client";

import Link from "next/link";
import { BarChart3, LogOut, Search, Shield, Sparkles } from "lucide-react";
import { signOut } from "next-auth/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SessionUser } from "@/lib/types";

const navItems = [
  { href: "/issues", label: "注目イシュー" },
  { href: "/search", label: "検索" },
  { href: "/submit", label: "投稿" },
  { href: "/mypage", label: "マイページ" },
  { href: "/me/insights", label: "自己理解" },
];

export function AppShell({
  children,
  user,
  mode,
}: {
  children: React.ReactNode;
  user: SessionUser;
  mode: string;
}) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col gap-6 px-4 py-4 lg:px-6">
      <header className="glass-panel sticky top-4 z-20 rounded-[32px] px-5 py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-3xl bg-slate-950 px-3 py-2 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <Link href="/issues" className="font-sans text-xl font-semibold tracking-tight">
                論点可視化
              </Link>
              <p className="text-sm text-slate-600">ニュースとX投稿を論点マップで読む</p>
            </div>
            <Badge tone={mode === "mock" ? "accent" : "muted"}>{mode === "mock" ? "Mock Mode" : "DB Mode"}</Badge>
          </div>
          <nav className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white/75"
              >
                {item.label}
              </Link>
            ))}
            {user.role === "ADMIN" ? (
              <>
                <Link
                  href="/admin/import"
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white/75"
                >
                  <Shield className="h-4 w-4" />
                  admin/import
                </Link>
                <Link
                  href="/admin/research"
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white/75"
                >
                  <BarChart3 className="h-4 w-4" />
                  admin/research
                </Link>
              </>
            ) : null}
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden rounded-full bg-white/70 px-4 py-2 text-sm text-slate-600 md:flex md:items-center md:gap-2">
              <Search className="h-4 w-4" />
              {user.name}
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                void signOut({ callbackUrl: "/login" });
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              ログアウト
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
