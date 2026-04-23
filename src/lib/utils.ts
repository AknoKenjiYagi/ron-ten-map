import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9faf]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function toInt(value: number) {
  return Math.round(value);
}

export function formatRelativeLabel(date: Date | string) {
  const target = typeof date === "string" ? new Date(date) : date;
  const diff = Date.now() - target.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));

  if (hours < 1) return "たった今";
  if (hours < 24) return `${hours}時間前`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}日前`;

  const months = Math.floor(days / 30);
  return `${months}か月前`;
}
