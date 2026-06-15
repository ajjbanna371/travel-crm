import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSuperAdmin } from "@/lib/current-user";
import { listFailedJobs } from "@/features/jobs/jobs.service";
import { FailedJobTable } from "@/features/jobs/components/failed-job-table";

export default async function FailedJobsPage() {
  const user = await requireSuperAdmin();
  const logs = await listFailedJobs({ userId: user.id, agencyId: null, userRole: "SUPER_ADMIN", roleId: user.roleId, agencyStatus: null, enabledModules: [] }, { limit: 100 });
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Operations" title="Failed Jobs" description="Review failed work and retry safe jobs with audit logging." />
      <Card className="rounded-lg">
        <CardHeader className="p-4"><CardTitle className="text-base">Failed job logs</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0"><FailedJobTable logs={logs} /></CardContent>
      </Card>
    </div>
  );
}
