import { NextRequest, NextResponse } from "next/server";
import { auditAction, cleanupOldAuditLogs } from "@/features/audit/audit.service";
import { AUDIT_ACTIONS } from "@/lib/audit";
import { auditCleanupSchema } from "@/features/audit/audit.schema";

export async function GET(request: NextRequest) {
  const expected = process.env.CRON_SECRET;
  const actual = request.headers.get("authorization");
  if (!expected || actual !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const retentionDays = auditCleanupSchema.parse(Object.fromEntries(request.nextUrl.searchParams.entries()));
  const result = await cleanupOldAuditLogs(retentionDays);
  await auditAction({
    agencyId: null,
    userId: null,
    module: "SYSTEM",
    action: AUDIT_ACTIONS.AUDIT_CLEANUP_RUN,
    entityType: "AuditLog",
    entityId: "cleanup",
    severity: "HIGH",
    description: "Audit cleanup cron ran.",
    metadata: { ...result, retentionDays: retentionDays.retentionDays }
  });
  return NextResponse.json({ ok: true, ...result });
}
