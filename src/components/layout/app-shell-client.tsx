"use client";

import { AppShell } from "@/components/layout/app-shell";
import type { SessionUser } from "@/lib/types";

export function AppShellClient({
  children,
  user,
  mode,
}: {
  children: React.ReactNode;
  user: SessionUser;
  mode: string;
}) {
  return (
    <AppShell user={user} mode={mode}>
      {children}
    </AppShell>
  );
}
