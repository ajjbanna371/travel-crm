"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireRole } from "@/lib/route-guards";
import { getCurrentUser } from "@/lib/current-user";
import { requireTenant } from "@/lib/tenant";
import { auditAction, cleanupOldAuditLogs, exportAgencyAuditLogs, exportPlatformAuditLogs } from "./audit.service";
import { auditCleanupSchema, auditExportSchema } from "./audit.schema";
import { AUDIT_ACTIONS } from "./audit.constants";

type ActionResult<T = void> = { success: true; message: string; data?: T } | { success: false; error: string };

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined]));
}

function safeError<T = void>(error: unknown): ActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof (error as { flatten: () => { fieldErrors: Record<string, string[]> } }).flatten === "function") {
    return { success: false, error: "Validation failed." };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

function buildDownloadUrl(base: string, params: URLSearchParams) {
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export async function exportAgencyAuditLogsAction(formData: FormData): Promise<ActionResult<{ downloadUrl: string; filename: string }>> {
  try {
    const tenant = await requireTenant();
    await requirePermission("audit.view");
    await requirePermission("report.export");
    const parsed = auditExportSchema.parse(values(formData, ["format", "module", "severity", "userId", "entityType", "action", "from", "to", "search"]));
    const { format: _format, ...filters } = parsed;
    void _format;
    const result = await exportAgencyAuditLogs(tenant, filters);
    await auditAction({
      agencyId: tenant.agencyId,
      userId: tenant.userId,
      module: "REPORT",
      action: AUDIT_ACTIONS.AUDIT_LOGS_EXPORTED,
      entityType: "AuditLog",
      entityId: tenant.agencyId,
      severity: "HIGH",
      description: "Agency audit export requested.",
      metadata: parsed
    });
    const params = new URLSearchParams();
    Object.entries({ ...parsed, format: result.format }).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
    });
    const downloadUrl = buildDownloadUrl("/api/agency/audit-logs/export", params);
    revalidatePath("/agency/audit-logs");
    return { success: true, message: "Audit export ready.", data: { downloadUrl, filename: result.filename } };
  } catch (error) {
    return safeError(error);
  }
}

export async function exportSuperAdminAuditLogsAction(formData: FormData): Promise<ActionResult<{ downloadUrl: string; filename: string }>> {
  try {
    const user = await requireRole(["SUPER_ADMIN"]);
    const parsed = auditExportSchema.parse(values(formData, ["agencyId", "format", "module", "severity", "userId", "entityType", "action", "from", "to", "search"]));
    const { format: _format, ...filters } = parsed;
    void _format;
    const result = await exportPlatformAuditLogs(filters);
    await auditAction({
      agencyId: null,
      userId: user.id,
      module: "SUPER_ADMIN",
      action: AUDIT_ACTIONS.AUDIT_LOGS_EXPORTED,
      entityType: "AuditLog",
      entityId: parsed.agencyId ?? "platform",
      severity: "HIGH",
      description: "Platform audit export requested.",
      metadata: parsed
    });
    const params = new URLSearchParams();
    Object.entries({ ...parsed, format: result.format }).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
    });
    const downloadUrl = buildDownloadUrl("/api/super-admin/audit-logs/export", params);
    revalidatePath("/super-admin/audit-logs");
    return { success: true, message: "Audit export ready.", data: { downloadUrl, filename: result.filename } };
  } catch (error) {
    return safeError(error);
  }
}

export async function cleanupAuditLogsAction(formData: FormData): Promise<ActionResult<{ deleted: number }>> {
  try {
    const user = await getCurrentUser();
    const parsed = auditCleanupSchema.parse(values(formData, ["retentionDays"]));
    if (!user || user.userRole !== "SUPER_ADMIN") throw new Error("Super Admin required.");
    const summary = await cleanupOldAuditLogs(parsed);
    await auditAction({
      agencyId: null,
      userId: user.id,
      module: "SUPER_ADMIN",
      action: AUDIT_ACTIONS.AUDIT_CLEANUP_RUN,
      entityType: "AuditLog",
      entityId: "cleanup",
      severity: "HIGH",
      description: "Audit retention cleanup executed.",
      metadata: { ...summary, retentionDays: parsed.retentionDays }
    });
    revalidatePath("/super-admin/audit-logs");
    revalidatePath("/super-admin/security-events");
    return { success: true, message: "Audit logs cleaned up.", data: { deleted: summary.deleted } };
  } catch (error) {
    return safeError(error);
  }
}
