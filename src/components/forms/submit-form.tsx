"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function SubmitForm() {
  const router = useRouter();
  const [articleUrl, setArticleUrl] = useState("");
  const [xPostUrl, setXPostUrl] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("AI,SNS炎上");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError("");

    const response = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        articleUrl,
        xPostUrl,
        description,
        tags: tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      }),
    });

    const data = (await response.json()) as { error?: string; slug?: string };
    setPending(false);

    if (!response.ok || !data.slug) {
      setError(data.error || "投入に失敗しました。");
      return;
    }

    router.push(`/issues/${data.slug}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>ニュース / X投稿を投入する</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input value={articleUrl} onChange={(event) => setArticleUrl(event.target.value)} placeholder="ニュース記事URL" />
          <Input value={xPostUrl} onChange={(event) => setXPostUrl(event.target.value)} placeholder="X投稿URL" />
          <Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="任意テキスト説明" />
          <Input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="タグをカンマ区切りで入力" />
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <div className="flex justify-end">
            <Button disabled={pending}>{pending ? "解析中..." : "解析してイシュー生成"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
