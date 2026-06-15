import { PageHeader } from "@/components/layout/page-header";
import { SecurityEventTable } from "@/features/audit/components/security-event-table";
import { AuditSummaryCards } from "@/features/audit/components/audit-summary-cards";
import { auditLogFiltersSchema } from "@/features/audit/audit.schema";
import { getPlatformAuditSummary, getSecurityEvents } from "@/features/audit/audit.service";
import { requireRole } from "@/lib/route-guards";

export default async function SuperAdminSecurityEventsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole(["SUPER_ADMIN"]);
  const filters = auditLogFiltersSchema.parse(await searchParams);
  const [summary, events] = await Promise.all([getPlatformAuditSummary(filters), getSecurityEvents(filters)]);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Security" title="Security Events" description="High-risk and critical audit events across the platform." />
      <AuditSummaryCards summary={summary} />
      <SecurityEventTable rows={events.rows} detailPrefix="/super-admin/audit-logs" />
    </div>
  );
}
