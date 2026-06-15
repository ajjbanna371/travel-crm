import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AuditSummary } from "../audit.types";

export function AuditSummaryCards({ summary }: { summary: AuditSummary }) {
  const cards = [
    ["Total events", summary.totalEvents],
    ["Critical events", summary.criticalEvents],
    ["High risk", summary.highRiskActions],
    ["Exports this month", summary.exportsThisMonth],
    ["Security events", summary.failedSecurityEvents]
  ] as const;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {cards.map(([label, value]) => (
        <Card key={label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{label}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
