import { redirect } from "next/navigation";

import { ImportForm } from "@/components/forms/import-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionUser } from "@/lib/auth/session";
import { isAdmin, listImportJobs } from "@/lib/data/repository";

export default async function AdminImportPage() {
  const user = await getSessionUser();
  if (!(await isAdmin(user))) redirect("/");
  const jobs = await listImportJobs();

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <ImportForm />
      <Card>
        <CardHeader>
          <CardTitle>Import job 監査ログ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {jobs.map((job) => (
            <div key={job.id} className="rounded-[24px] bg-white/80 p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{job.status}</span>
                <span className="text-slate-500">{job.provider}</span>
              </div>
              <p className="mt-2 break-all text-slate-700">{job.sourceUrl}</p>
              <p className="mt-2 text-slate-500">{job.resultSummary || job.errorMessage}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
