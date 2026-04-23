import { cn } from "@/lib/utils";

export function ProgressMeter({
  value,
  className,
  tone = "accent",
}: {
  value: number;
  className?: string;
  tone?: "accent" | "danger" | "neutral";
}) {
  const toneClass = {
    accent: "from-teal-600 to-cyan-500",
    danger: "from-orange-500 to-red-600",
    neutral: "from-slate-500 to-slate-700",
  }[tone];

  return (
    <div className={cn("h-2.5 w-full rounded-full bg-slate-200", className)}>
      <div
        className={cn("h-full rounded-full bg-gradient-to-r", toneClass)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
