"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ImportForm() {
  const [sourceUrl, setSourceUrl] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("SNS炎上,AI");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError("");

    const response = await fetch("/api/admin/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        articleUrl: sourceUrl,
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
      setError(data.error || "importに失敗しました。");
      return;
    }

    router.push(`/issues/${data.slug}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>admin/import</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={submit}>
          <Input value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} placeholder="記事URL or RSS候補URL" />
          <Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="収集背景メモ" />
          <Input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="タグ" />
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <div className="flex justify-end">
            <Button disabled={pending}>{pending ? "取り込み中..." : "取り込む"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
