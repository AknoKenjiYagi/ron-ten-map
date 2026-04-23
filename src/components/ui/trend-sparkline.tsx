import { cn } from "@/lib/utils";

function buildPath(values: number[], width: number, height: number) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  return values
    .map((value, index) => {
      const x = (index / Math.max(1, values.length - 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function TrendSparkline({
  values,
  className,
  tone = "rise",
}: {
  values: number[];
  className?: string;
  tone?: "rise" | "neutral" | "heat";
}) {
  const safe = values.length ? values : [0, 0, 0, 0];
  const stroke = tone === "rise" ? "#10b981" : tone === "heat" ? "#f97316" : "#64748b";
  const fill = tone === "rise" ? "rgba(16,185,129,0.14)" : tone === "heat" ? "rgba(249,115,22,0.16)" : "rgba(100,116,139,0.14)";
  const path = buildPath(safe, 100, 32);

  return (
    <svg viewBox="0 0 100 36" className={cn("h-9 w-full", className)} preserveAspectRatio="none" aria-hidden="true">
      <path d={`${path} L100,36 L0,36 Z`} fill={fill} />
      <path d={path} fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
