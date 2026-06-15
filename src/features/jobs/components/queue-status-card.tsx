import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import type { QueueMetrics } from "@/features/jobs/jobs.types";

export function QueueStatusCard({ metric }: { metric: QueueMetrics }) {
  return (
    <Card className="rounded-lg">
      <CardHeader className="p-4">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base">{metric.label}</CardTitle>
          <StatusBadge tone={metric.enabled ? "success" : "warning"}>{metric.enabled ? "Enabled" : "Fallback"}</StatusBadge>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-3 p-4 pt-0 text-sm">
        <Metric label="Waiting" value={metric.waiting} />
        <Metric label="Active" value={metric.active} />
        <Metric label="Failed" value={metric.failed} />
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="font-semibold">{value}</p></div>;
}
