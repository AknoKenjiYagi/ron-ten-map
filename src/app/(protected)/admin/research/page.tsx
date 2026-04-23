import { redirect } from "next/navigation";

import { PipelineStatusCard } from "@/components/live/pipeline-status-card";
import { AdminResearchDashboard } from "@/components/research/admin-research-dashboard";
import { getSessionUser } from "@/lib/auth/session";
import { getAdminResearchData, isAdmin } from "@/lib/data/repository";

export default async function AdminResearchPage() {
  const user = await getSessionUser();
  if (!(await isAdmin(user))) redirect("/");

  const data = await getAdminResearchData();
  return (
    <div className="space-y-6">
      <PipelineStatusCard canReplay />
      <AdminResearchDashboard data={data} />
    </div>
  );
}
