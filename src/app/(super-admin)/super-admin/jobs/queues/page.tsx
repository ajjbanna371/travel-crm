import { PageHeader } from "@/components/layout/page-header";
import { getQueueMetricsList } from "@/features/jobs/jobs.service";
import { QueueStatusCard } from "@/features/jobs/components/queue-status-card";
import { requireSuperAdmin } from "@/lib/current-user";

export default async function JobQueuesPage() {
  await requireSuperAdmin();
  const metrics = await getQueueMetricsList();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Operations" title="Queue Status" description="BullMQ queue counts by waiting, active, completed, failed, delayed, and paused states." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{metrics.map((metric) => <QueueStatusCard key={metric.queueName} metric={metric} />)}</div>
    </div>
  );
}
