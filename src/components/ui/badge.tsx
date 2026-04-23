import * as React from "react";

import { cn } from "@/lib/utils";

export function Badge({
  className,
  tone = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: "default" | "accent" | "danger" | "muted" }) {
  const tones = {
    default: "bg-slate-950/6 text-slate-700",
    accent: "bg-teal-700/10 text-teal-900 ring-1 ring-teal-900/8",
    danger: "bg-red-700/10 text-red-900 ring-1 ring-red-900/8",
    muted: "bg-white/72 text-slate-600 ring-1 ring-slate-200/90",
  };

  return (
    <span
      className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-medium", tones[tone], className)}
      {...props}
    />
  );
}
