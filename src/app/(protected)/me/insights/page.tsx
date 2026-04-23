import { MeInsightsDashboard } from "@/components/research/me-insights-dashboard";
import { ResearchConsentToggle } from "@/components/research/research-consent-toggle";
import { getSessionUser } from "@/lib/auth/session";
import { getUserInsights } from "@/lib/data/repository";

export default async function MeInsightsPage() {
  const user = await getSessionUser();
  if (!user) return null;
  const data = await getUserInsights(user);

  return (
    <div className="space-y-6">
      <ResearchConsentToggle consent={data.consent} />
      <MeInsightsDashboard data={data} />
    </div>
  );
}
