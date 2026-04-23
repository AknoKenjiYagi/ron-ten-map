import { cn } from "@/lib/utils";

export function IssueHeatMeter({ value, label, className }: { value: number; label?: string; className?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  const bars = Array.from({ length: 12 }).map((_, index) => {
    const active = safe / 8.3 > index;
    return (
      <div
        key={index}
        className={cn(
          "h-full w-1.5 rounded-full transition",
          active ? "bg-gradient-to-t from-orange-500 via-amber-400 to-red-500" : "bg-slate-200",
        )}
        style={{ opacity: active ? 0.55 + index * 0.03 : 1 }}
      />
    );
  });

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-8 items-end gap-1">{bars}</div>
      <div className="text-right">
        <div className="text-lg font-semibold leading-none text-slate-900">{safe}</div>
        {label ? <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">{label}</div> : null}
      </div>
    </div>
  );
}
