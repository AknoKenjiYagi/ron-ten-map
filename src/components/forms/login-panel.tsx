"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { LoginMethod } from "@/lib/types";

export function LoginPanel({ methods }: { methods: LoginMethod[] }) {
  const callbackUrl = "/issues";
  const [name, setName] = useState("Demo User");
  const [email, setEmail] = useState("user@example.com");
  const [pending, setPending] = useState(false);

  const onMockLogin = async (role: "USER" | "ADMIN") => {
    setPending(true);
    await signIn("credentials", { name, email: role === "ADMIN" ? "admin@example.com" : email, role, callbackUrl });
    setPending(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      <Card className="overflow-hidden">
        <CardHeader className="pb-2">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Login</p>
          <CardTitle className="text-4xl">ニュースより先に、争点を掴む。</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 text-sm leading-7 text-slate-700">
          <p>
            このMVPは、炎上トピックやニュースを「賛成 / 反対 / 中立 / 別視点」の争点に分解して読めます。X OAuth未接続でも、Mockログインですぐにデモ可能です。
          </p>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-[24px] bg-white/80 p-4">
              <div className="font-sans text-lg font-semibold">論点カード</div>
              <p className="mt-2 text-sm text-slate-600">3つ以上の主要論点を見取り図で把握</p>
            </div>
            <div className="rounded-[24px] bg-white/80 p-4">
              <div className="font-sans text-lg font-semibold">引用透明性</div>
              <p className="mt-2 text-sm text-slate-600">どの投稿・記事を根拠にしたか見える</p>
            </div>
            <div className="rounded-[24px] bg-white/80 p-4">
              <div className="font-sans text-lg font-semibold">匿名議論</div>
              <p className="mt-2 text-sm text-slate-600">匿名ハンドルでコメント参加</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>サインイン</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {methods
            .filter((method) => method.enabled && method.id !== "mock")
            .map((method) => (
              <Button
                key={method.id}
                className="w-full"
                onClick={() => {
                  void signIn(method.id === "x" ? "twitter" : "line", { callbackUrl });
                }}
              >
                {method.label}
              </Button>
            ))}
          <div className="rounded-[24px] border border-dashed border-slate-300 p-4">
            <p className="mb-4 text-sm text-slate-600">API未接続でも、開発用Mockログインで全画面を確認できます。</p>
            <div className="space-y-3">
              <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="表示名" />
              <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="メールアドレス" />
            </div>
            <div className="mt-4 grid gap-2 md:grid-cols-2">
              <Button disabled={pending} onClick={() => void onMockLogin("USER")}>
                Mock User で入る
              </Button>
              <Button disabled={pending} variant="secondary" onClick={() => void onMockLogin("ADMIN")}>
                Mock Admin で入る
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
