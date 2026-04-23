"use client";

import Link from "next/link";
import { Home, Search, Flame, User2, PlusSquare } from "lucide-react";

import type { SessionUser } from "@/lib/types";

const items = [
  { href: "/", label: "ホーム", icon: Home },
  { href: "/issues", label: "話題", icon: Flame },
  { href: "/search", label: "検索", icon: Search },
];

export function MobileDock({ user }: { user: SessionUser | null }) {
  return (
    <div className="fixed inset-x-0 bottom-3 z-30 px-3 lg:hidden">
      <div className="glass-panel mx-auto flex max-w-xl items-center justify-between rounded-[26px] px-3 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] text-slate-700">
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <Link
          href={user ? "/submit" : "/login"}
          className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl bg-slate-950 px-2 py-2 text-[11px] text-white"
        >
          <PlusSquare className="h-5 w-5" />
          <span>投稿</span>
        </Link>
        <Link
          href={user ? "/mypage" : "/login"}
          className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] text-slate-700"
        >
          <User2 className="h-5 w-5" />
          <span>{user ? "マイページ" : "ログイン"}</span>
        </Link>
      </div>
    </div>
  );
}
