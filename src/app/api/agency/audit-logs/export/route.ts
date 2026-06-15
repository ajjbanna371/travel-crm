import { NextRequest } from "next/server";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { auditAction } from "@/features/audit/audit.service";
import { AUDIT_ACTIONS } from "@/lib/audit";
import { auditExportSchema } from "@/features/audit/audit.schema";
import { buildAuditDownloadPayload, buildAuditExportFilename, mapAuditRowsForExport } from "@/features/audit/audit.export";
import { listAgencyAuditLogs } from "@/features/audit/audit.service";
import { NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const tenant = await requireTenant();
  await requirePermission("audit.view");
  await requirePermission("report.export");
  const parsed = auditExportSchema.parse(Object.fromEntries(request.nextUrl.searchParams.entries()));
  const { format, ...filters } = parsed;
  const rows = await listAgencyAuditLogs(tenant, { ...filters, page: 1, pageSize: 1000 });
  const mapped = mapAuditRowsForExport(
    rows.rows.map((row) => ({
      createdAt: row.createdAt.toISOString(),
      agencyName: row.agencyName,
      userName: row.userName,
      module: row.module,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      severity: row.severity,
      description: row.description,
      ipAddress: row.ipAddress,
      userAgent: row.userAgent
    }))
  );
  const payload = buildAuditDownloadPayload({
    filename: buildAuditExportFilename("agency", format),
    format,
    rows: mapped
  });
  await auditAction({
    agencyId: tenant.agencyId,
    userId: tenant.userId,
    module: "REPORT",
    action: AUDIT_ACTIONS.AUDIT_LOGS_EXPORTED,
    entityType: "AuditLog",
    entityId: tenant.agencyId,
    severity: "HIGH",
    description: "Agency audit export downloaded.",
    metadata: parsed
  });
  return new NextResponse(payload.body as BodyInit, {
    headers: {
      "Content-Type": payload.contentType,
      "Content-Disposition": `attachment; filename="${payload.filename}"`
    }
  });
}
