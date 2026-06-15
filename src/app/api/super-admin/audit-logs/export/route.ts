import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/route-guards";
import { auditAction } from "@/features/audit/audit.service";
import { AUDIT_ACTIONS } from "@/lib/audit";
import { auditExportSchema } from "@/features/audit/audit.schema";
import { buildAuditDownloadPayload, buildAuditExportFilename, mapAuditRowsForExport } from "@/features/audit/audit.export";
import { listPlatformAuditLogs } from "@/features/audit/audit.service";
import { getCurrentUser } from "@/lib/current-user";

export async function GET(request: NextRequest) {
  await requireRole(["SUPER_ADMIN"]);
  const parsed = auditExportSchema.parse(Object.fromEntries(request.nextUrl.searchParams.entries()));
  const { format, ...filters } = parsed;
  const rows = await listPlatformAuditLogs({ ...filters, page: 1, pageSize: 1000 });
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
    filename: buildAuditExportFilename("platform", format),
    format,
    rows: mapped
  });
  const user = await getCurrentUser();
  await auditAction({
    agencyId: null,
    userId: user?.id ?? null,
    module: "SUPER_ADMIN",
    action: AUDIT_ACTIONS.AUDIT_LOGS_EXPORTED,
    entityType: "AuditLog",
    entityId: filters.agencyId ?? "platform",
    severity: "HIGH",
    description: "Platform audit export downloaded.",
    metadata: parsed
  });
  return new NextResponse(payload.body as BodyInit, {
    headers: {
      "Content-Type": payload.contentType,
      "Content-Disposition": `attachment; filename="${payload.filename}"`
    }
  });
}
