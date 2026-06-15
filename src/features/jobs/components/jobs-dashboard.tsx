import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { JobTable } from "@/features/jobs/components/job-table";
import { QueueMetricsCard } from "@/features/jobs/components/queue-metrics-card";
import { QueueStatusCard } from "@/features/jobs/components/queue-status-card";
import type { QueueMetrics } from "@/features/jobs/jobs.types";

type Dashboard = {
  redis: { configured: boolean; status: string };
  queueEnabled: boolean;
  totalToday: number;
  completedToday: number;
  failedToday: number;
  active: number;
  delayed: number;
  waiting: number;
  metrics: QueueMetrics[];
};

export function JobsDashboard({ dashboard, logs }: { dashboard: Dashboard; logs: Parameters<typeof JobTable>[0]["logs"] }) {
  return (
    <div className="space-y-6">
      <Card className="rounded-lg">
        <CardHeader className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base">Queue Runtime</CardTitle>
            <div className="flex gap-2">
              <StatusBadge tone={dashboard.redis.configured ? "success" : "warning"}>{dashboard.redis.status}</StatusBadge>
              <StatusBadge tone={dashboard.queueEnabled ? "success" : "warning"}>{dashboard.queueEnabled ? "BullMQ enabled" : "Immediate fallback"}</StatusBadge>
            </div>
          </div>
        </CardHeader>
      </Card>
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <QueueMetricsCard title="Total today" value={dashboard.totalToday} />
        <QueueMetricsCard title="Completed" value={dashboard.completedToday} />
        <QueueMetricsCard title="Failed" value={dashboard.failedToday} />
        <QueueMetricsCard title="Active" value={dashboard.active} />
        <QueueMetricsCard title="Delayed" value={dashboard.delayed} />
        <QueueMetricsCard title="Waiting" value={dashboard.waiting} />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{dashboard.metrics.map((metric) => <QueueStatusCard key={metric.queueName} metric={metric} />)}</div>
      <Card className="rounded-lg">
        <CardHeader className="p-4"><CardTitle className="text-base">Recent Jobs</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0"><JobTable logs={logs} /></CardContent>
      </Card>
    </div>
  );
}
