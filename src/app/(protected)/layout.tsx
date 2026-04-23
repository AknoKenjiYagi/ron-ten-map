import { redirect } from "next/navigation";

import { AppShellClient } from "@/components/layout/app-shell-client";
import { getSessionUser } from "@/lib/auth/session";
import { getRepositoryMode } from "@/lib/data/repository";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const mode = await getRepositoryMode();

  return (
    <AppShellClient user={user} mode={mode}>
      {children}
    </AppShellClient>
  );
}
