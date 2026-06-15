import { PageHeader } from "@/components/layout/page-header";
import { AuditDashboard } from "@/features/audit/components/audit-dashboard";
import { AuditExportButton } from "@/features/audit/components/audit-export-button";
import { AuditFilters } from "@/features/audit/components/audit-filters";
import { auditLogFiltersSchema } from "@/features/audit/audit.schema";
import { getPlatformAuditSummary, listPlatformAuditLogs } from "@/features/audit/audit.service";
import { requireRole } from "@/lib/route-guards";

export default async function SuperAdminAuditLogsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole(["SUPER_ADMIN"]);
  const params = await searchParams;
  const filters = auditLogFiltersSchema.parse(params);
  const [summary, logs] = await Promise.all([getPlatformAuditSummary(filters), listPlatformAuditLogs(filters)]);
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (typeof value === "string" && value) query.set(key, value);
  });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Platform compliance" title="Audit Logs" description="Cross-agency audit visibility for the platform team." />
      <AuditExportButton href={`/api/super-admin/audit-logs/export?${query.toString()}`} label="Export platform logs" />
      <AuditFilters defaults={filters} />
      <AuditDashboard summary={summary} rows={logs.rows} detailPrefix="/super-admin/audit-logs" />
    </div>
  );
}
