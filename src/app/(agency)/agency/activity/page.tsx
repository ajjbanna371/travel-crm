import { PageHeader } from "@/components/layout/page-header";
import { ActivityTimeline } from "@/features/audit/components/activity-timeline";
import { activityFiltersSchema } from "@/features/audit/audit.schema";
import { getAgencyActivity } from "@/features/audit/audit.service";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";

export default async function AgencyActivityPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("audit.view");
  const filters = activityFiltersSchema.parse(await searchParams);
  const activity = await getAgencyActivity(tenant, filters);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Agency activity" title="Activity Timeline" description="Recent entity changes, file uploads, WhatsApp, and operational events." />
      <ActivityTimeline rows={activity.rows} />
    </div>
  );
}
