import { PageHeader } from "@/components/layout/page-header";
import { requireSuperAdmin } from "@/lib/current-user";
import { getJobsDashboard, listJobLogs } from "@/features/jobs/jobs.service";
import { JobsDashboard } from "@/features/jobs/components/jobs-dashboard";

export default async function SuperAdminJobsPage() {
  const user = await requireSuperAdmin();
  const dashboard = await getJobsDashboard();
  const logs = await listJobLogs({ userId: user.id, agencyId: null, userRole: "SUPER_ADMIN", roleId: user.roleId, agencyStatus: null, enabledModules: [] }, { limit: 25 });
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Operations" title="Jobs / Queues" description="Monitor background workers, queue depth, fallback mode, and recent job execution." />
      <JobsDashboard dashboard={dashboard} logs={logs} />
    </div>
  );
}
