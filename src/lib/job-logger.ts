import { and, desc, eq, gte, lte, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { jobLogs } from "@/db/schema";
import { createAuditLog, JOB_AUDIT_EVENTS } from "@/lib/audit";
import type { JobName, JobPayload, JobStatus, QueueName } from "@/features/jobs/jobs.types";

const SENSITIVE_KEYS = ["token", "secret", "password", "apikey", "api_key", "authorization"];

export function sanitizePayload(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, nested]) => {
      const lower = key.toLowerCase();
      if (SENSITIVE_KEYS.some((sensitive) => lower.includes(sensitive))) return [key, "[REDACTED]"];
      if (nested && typeof nested === "object" && !Array.isArray(nested)) return [key, sanitizePayload(nested)];
      return [key, nested];
    })
  );
}

export async function createJobLog(data: {
  agencyId?: string | null;
  queueName: QueueName;
  jobName: JobName;
  jobId?: string | null;
  attempts?: number;
  maxAttempts?: number;
  payload: JobPayload;
}) {
  const [log] = await db
    .insert(jobLogs)
    .values({
      agencyId: data.agencyId ?? null,
      queueName: data.queueName,
      jobName: data.jobName,
      jobId: data.jobId ?? null,
      status: "QUEUED",
      attempts: data.attempts ?? 0,
      maxAttempts: data.maxAttempts ?? 3,
      payload: sanitizePayload(data.payload)
    })
    .returning();
  await createAuditLog({
    agencyId: data.agencyId ?? null,
    action: JOB_AUDIT_EVENTS.QUEUED,
    entityType: "Job",
    entityId: log.id,
    newValues: { queueName: data.queueName, jobName: data.jobName, jobId: data.jobId ?? null }
  });
  return log;
}

export async function markJobStarted(jobLogId: string, attempts = 1) {
  await db
    .update(jobLogs)
    .set({ status: "STARTED", attempts, startedAt: new Date(), updatedAt: new Date() })
    .where(eq(jobLogs.id, jobLogId));
  await auditFromLog(jobLogId, JOB_AUDIT_EVENTS.STARTED);
}

export async function markJobCompleted(jobLogId: string, result: Record<string, unknown> = {}) {
  await db
    .update(jobLogs)
    .set({ status: "COMPLETED", result, completedAt: new Date(), updatedAt: new Date() })
    .where(eq(jobLogs.id, jobLogId));
  await auditFromLog(jobLogId, JOB_AUDIT_EVENTS.COMPLETED, result);
}

export async function markJobFailed(jobLogId: string, error: unknown, attempts?: number) {
  const message = error instanceof Error ? error.message : String(error);
  await db
    .update(jobLogs)
    .set({ status: "FAILED", errorMessage: message, attempts, failedAt: new Date(), updatedAt: new Date() })
    .where(eq(jobLogs.id, jobLogId));
  await auditFromLog(jobLogId, JOB_AUDIT_EVENTS.FAILED, { errorMessage: message });
}

export async function listJobLogs(filters: {
  agencyId?: string;
  queueName?: string;
  jobName?: string;
  jobId?: string;
  status?: JobStatus;
  from?: Date;
  to?: Date;
  limit?: number;
}) {
  return db
    .select()
    .from(jobLogs)
    .where(buildJobFilters(filters))
    .orderBy(desc(jobLogs.createdAt))
    .limit(filters.limit ?? 50);
}

export async function listFailedJobs(filters: Parameters<typeof listJobLogs>[0]) {
  return listJobLogs({ ...filters, status: "FAILED" });
}

async function auditFromLog(jobLogId: string, action: string, values: Record<string, unknown> = {}) {
  const [log] = await db.select().from(jobLogs).where(eq(jobLogs.id, jobLogId)).limit(1);
  if (!log) return;
  await createAuditLog({
    agencyId: log.agencyId,
    action,
    entityType: "Job",
    entityId: log.id,
    newValues: { queueName: log.queueName, jobName: log.jobName, jobId: log.jobId, ...values }
  });
}

function buildJobFilters(filters: Parameters<typeof listJobLogs>[0]) {
  const conditions: SQL[] = [];
  if (filters.agencyId) conditions.push(eq(jobLogs.agencyId, filters.agencyId));
  if (filters.queueName) conditions.push(eq(jobLogs.queueName, filters.queueName));
  if (filters.jobName) conditions.push(eq(jobLogs.jobName, filters.jobName));
  if (filters.jobId) conditions.push(eq(jobLogs.jobId, filters.jobId));
  if (filters.status) conditions.push(eq(jobLogs.status, filters.status));
  if (filters.from) conditions.push(gte(jobLogs.createdAt, filters.from));
  if (filters.to) conditions.push(lte(jobLogs.createdAt, filters.to));
  return conditions.length ? and(...conditions) : undefined;
}
