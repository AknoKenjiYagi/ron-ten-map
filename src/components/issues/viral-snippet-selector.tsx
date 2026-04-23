"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import type { ShareTemplate } from "@/lib/types";

export function ViralSnippetSelector({ templates }: { templates: ShareTemplate[] }) {
  const [active, setActive] = useState(templates[1]?.id || templates[0]?.id);
  const current = templates.find((template) => template.id === active) || templates[0];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {templates.map((template) => (
          <button key={template.id} type="button" onClick={() => setActive(template.id)}>
            <Badge tone={template.id === current.id ? "accent" : "muted"}>{template.label}</Badge>
          </button>
        ))}
      </div>
      <div className="rounded-[20px] border border-slate-200 bg-white/80 p-4 text-sm leading-6 text-slate-700">{current.text}</div>
    </div>
  );
}
