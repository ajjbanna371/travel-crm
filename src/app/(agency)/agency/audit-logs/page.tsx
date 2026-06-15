import { PageHeader } from "@/components/layout/page-header";
import { AuditDashboard } from "@/features/audit/components/audit-dashboard";
import { AuditExportButton } from "@/features/audit/components/audit-export-button";
import { AuditFilters } from "@/features/audit/components/audit-filters";
import { auditLogFiltersSchema } from "@/features/audit/audit.schema";
import { getAgencyAuditSummary, listAgencyAuditLogs } from "@/features/audit/audit.service";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";

export default async function AgencyAuditLogsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("audit.view");
  const params = await searchParams;
  const filters = auditLogFiltersSchema.parse(params);
  const [summary, logs] = await Promise.all([getAgencyAuditSummary(tenant, filters), listAgencyAuditLogs(tenant, filters)]);

  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (typeof value === "string" && value) query.set(key, value);
  });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Agency compliance" title="Audit Logs" description="View activity and change history for your agency." />
      <div className="flex flex-wrap gap-3">
        <AuditExportButton href={`/api/agency/audit-logs/export?${query.toString()}`} label="Export audit logs" />
      </div>
      <AuditFilters defaults={filters} />
      <AuditDashboard summary={summary} rows={logs.rows} detailPrefix="/agency/audit-logs" />
    </div>
  );
}
