import { PublicHome } from "@/components/public/public-home";
import { PublicShell } from "@/components/public/public-shell";
import { LiveUpdatesBar } from "@/components/live/live-updates-bar";
import { getLoginMethods } from "@/lib/auth/providers";
import { getSessionUser } from "@/lib/auth/session";
import { getIssueBySlug, getTopPageData } from "@/lib/data/repository";
import type { IssueRecord } from "@/lib/types";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [user, methods, data] = await Promise.all([getSessionUser(), Promise.resolve(getLoginMethods()), getTopPageData(category)]);
  const allIssues = await Promise.all(data.featuredIssues.map((issue) => getIssueBySlug(issue.id)));
  const resolvedIssues = allIssues.filter((issue): issue is IssueRecord => Boolean(issue));

  return (
    <PublicShell user={user} methods={methods}>
      <LiveUpdatesBar category={category} />
      <PublicHome
        data={data}
        allIssues={resolvedIssues}
        selectedCategory={category}
        user={user}
        methods={methods}
      />
    </PublicShell>
  );
}
