import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth/config";
import type { SessionUser } from "@/lib/types";

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !session.user.id) return null;

  return {
    id: session.user.id,
    name: session.user.name || "Anonymous User",
    email: session.user.email,
    role: session.user.role || "USER",
  };
}
