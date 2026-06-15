import { PageHeader } from "@/components/layout/page-header";
import { ActivityTimeline } from "@/features/audit/components/activity-timeline";
import { activityFiltersSchema } from "@/features/audit/audit.schema";
import { getPlatformActivity } from "@/features/audit/audit.service";
import { requireRole } from "@/lib/route-guards";

export default async function SuperAdminActivityPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole(["SUPER_ADMIN"]);
  const filters = activityFiltersSchema.parse(await searchParams);
  const activity = await getPlatformActivity(filters);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Platform activity" title="Activity Timeline" description="Cross-agency activity history." />
      <ActivityTimeline rows={activity.rows} />
    </div>
  );
}
