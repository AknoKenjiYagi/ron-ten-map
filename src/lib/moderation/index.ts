import type { CommentRecord } from "@/lib/types";

const NG_WORDS = ["差別語", "殺す", "死ね", "doxx", "個人情報"];
const rateLimiter = new Map<string, number[]>();

export function validateCommentContent(content: string) {
  const normalized = content.trim();

  if (!normalized) {
    return { ok: false, reason: "コメントを入力してください。" };
  }

  if (normalized.length < 4) {
    return { ok: false, reason: "コメントは4文字以上で入力してください。" };
  }

  if (normalized.length > 280) {
    return { ok: false, reason: "コメントは280文字以内にしてください。" };
  }

  const blocked = NG_WORDS.find((word) => normalized.toLowerCase().includes(word.toLowerCase()));
  if (blocked) {
    return { ok: false, reason: "NGワードを含むため投稿できません。" };
  }

  return { ok: true as const };
}

export function checkRateLimit(userId: string, limit = 5, windowMs = 1000 * 60 * 10) {
  const now = Date.now();
  const timestamps = rateLimiter.get(userId) ?? [];
  const active = timestamps.filter((time) => now - time < windowMs);

  if (active.length >= limit) {
    rateLimiter.set(userId, active);
    return { ok: false, reason: "短時間での投稿が多すぎます。少し待ってください。" };
  }

  active.push(now);
  rateLimiter.set(userId, active);
  return { ok: true as const };
}

export function moderateComment(comment: CommentRecord) {
  const validation = validateCommentContent(comment.content);

  if (!validation.ok) {
    return {
      ...comment,
      status: "FLAGGED" as const,
      moderationReason: validation.reason,
    };
  }

  return comment;
}

export function buildAnonymousHandle(userId: string) {
  const suffix = userId.replace(/[^a-zA-Z0-9]/g, "").slice(-4).toUpperCase().padEnd(4, "X");
  return `匿名${suffix}`;
}
