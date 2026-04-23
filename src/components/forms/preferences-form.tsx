"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PreferencesForm({
  categories,
  selected,
}: {
  categories: string[];
  selected: string[];
}) {
  const [values, setValues] = useState<string[]>(selected);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  const toggle = (category: string) => {
    setValues((current) =>
      current.includes(category) ? current.filter((item) => item !== category) : [...current, category],
    );
  };

  const save = async () => {
    setPending(true);
    await fetch("/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categories: values }),
    });
    setPending(false);
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>興味カテゴリ</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = values.includes(category);
            return (
              <button key={category} type="button" onClick={() => toggle(category)}>
                <Badge tone={active ? "accent" : "muted"}>{category}</Badge>
              </button>
            );
          })}
        </div>
        <div className="flex justify-end">
          <Button onClick={save} disabled={pending}>
            {pending ? "保存中..." : "保存"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
