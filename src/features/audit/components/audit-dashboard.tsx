import { AuditChart } from "./audit-chart";
import { AuditSummaryCards } from "./audit-summary-cards";
import { AuditLogTable } from "./audit-log-table";
import type { AuditSummary } from "../audit.types";

export function AuditDashboard({
  summary,
  rows,
  detailPrefix
}: {
  summary: AuditSummary;
  rows: Array<any>;
  detailPrefix: string;
}) {
  return (
    <div className="space-y-6">
      <AuditSummaryCards summary={summary} />
      <AuditChart data={summary.topUsers.map((row) => ({ name: row.userName ?? "System", count: row.count }))} />
      <AuditLogTable rows={rows} detailPrefix={detailPrefix} />
    </div>
  );
}
