import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { fileAssets } from "@/db/schema";
import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { addJob } from "@/lib/queue";

export async function queueReportExport(payload: { agencyId: string; reportType: string; format: "csv" | "xlsx"; requestedById?: string }) {
  return addJob(QUEUE_NAMES.report, payload.format === "xlsx" ? JOB_NAMES.EXPORT_REPORT_XLSX : JOB_NAMES.EXPORT_REPORT_CSV, payload);
}

export async function exportReportJob(payload: Record<string, unknown>) {
  const agencyId = String(payload.agencyId ?? "");
  const reportType = String(payload.reportType ?? "generic");
  const format = String(payload.format ?? "csv");
  if (!agencyId) throw new Error("agencyId is required for report export.");
  const fileName = `${reportType}-${Date.now()}.${format}`;
  const [asset] = await db
    .insert(fileAssets)
    .values({
      agencyId,
      uploadedById: payload.requestedById ? String(payload.requestedById) : null,
      type: "OTHER",
      fileName,
      fileUrl: `/exports/${agencyId}/${fileName}`,
      storageKey: `exports/${agencyId}/${fileName}`,
      bucket: process.env.STORAGE_BUCKET || "travel-crm",
      visibility: "PRIVATE",
      mimeType: format === "xlsx" ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : "text/csv",
      size: 0,
      metadata: { reportType, format }
    })
    .returning();
  return { fileAssetId: asset.id, fileUrl: asset.fileUrl };
}

export async function assertReportExportBelongsToAgency(fileAssetId: string, agencyId: string) {
  const [asset] = await db.select({ id: fileAssets.id }).from(fileAssets).where(and(eq(fileAssets.id, fileAssetId), eq(fileAssets.agencyId, agencyId))).limit(1);
  if (!asset) throw new Error("Report export not found for agency.");
}
