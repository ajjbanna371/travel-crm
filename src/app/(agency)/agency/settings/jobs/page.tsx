import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAgencyUser } from "@/lib/current-user";
import { getAgencyJobLogs } from "@/features/jobs/jobs.service";
import { JobTable } from "@/features/jobs/components/job-table";

export default async function AgencyJobsPage() {
  const user = await requireAgencyUser();
  if (!user.agencyId) throw new Error("Agency context required.");
  const userRole = user.userRole === "STAFF" ? "STAFF" : "AGENCY_ADMIN";
  const logs = await getAgencyJobLogs({ userId: user.id, agencyId: user.agencyId, userRole, roleId: user.roleId, agencyStatus: "ACTIVE", enabledModules: [] }, { limit: 50 });
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title="Jobs" description="Recent background work for your agency, including exports, PDFs, WhatsApp, FASTag, and GPS sync." />
      <Card className="rounded-lg">
        <CardHeader className="p-4"><CardTitle className="text-base">Agency job history</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0"><JobTable logs={logs} /></CardContent>
      </Card>
    </div>
  );
}
