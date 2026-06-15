import { and, lt, ne } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";
import { AUDIT_RETENTION_DAYS } from "./audit.constants";

export async function cleanupOldAuditLogs(options: { retentionDays?: number } = {}) {
  const retentionDays = options.retentionDays ?? AUDIT_RETENTION_DAYS;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - retentionDays);

  const candidateRows = await db
    .select({ id: auditLogs.id, severity: auditLogs.severity })
    .from(auditLogs)
    .where(and(lt(auditLogs.createdAt, cutoff), ne(auditLogs.severity, "CRITICAL")))
    .limit(1);

  if (!candidateRows.length) {
    return { deleted: 0, retainedCritical: 0, cutoff };
  }

  const deleted = await db
    .delete(auditLogs)
    .where(and(lt(auditLogs.createdAt, cutoff), ne(auditLogs.severity, "CRITICAL")))
    .returning({ id: auditLogs.id });
  return { deleted: deleted.length, retainedCritical: 0, cutoff };
}
