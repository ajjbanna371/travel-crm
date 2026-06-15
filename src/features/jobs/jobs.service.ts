import { and, count, desc, eq, gte, isNull, lte, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { jobLogs } from "@/db/schema";
import { createAuditLog, JOB_AUDIT_EVENTS } from "@/lib/audit";
import { getRedisStatus } from "@/lib/redis";
import { addJob, getAllQueueNames, getQueueMetrics, isQueueEnabled } from "@/lib/queue";
import { listFailedJobs as listFailedJobLogs, listJobLogs as listLogs } from "@/lib/job-logger";
import { jobLogFiltersSchema, retryJobSchema } from "@/features/jobs/jobs.schema";
import type { JobsContext, QueueName } from "@/features/jobs/jobs.types";

export async function getJobsDashboard() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [totalToday] = await db.select({ value: count() }).from(jobLogs).where(gte(jobLogs.createdAt, today));
  const [completed] = await db.select({ value: count() }).from(jobLogs).where(and(gte(jobLogs.createdAt, today), eq(jobLogs.status, "COMPLETED")));
  const [failed] = await db.select({ value: count() }).from(jobLogs).where(and(gte(jobLogs.createdAt, today), eq(jobLogs.status, "FAILED")));
  const metrics = await getQueueMetricsList();
  const redis = await getRedisStatus();
  return {
    redis,
    queueEnabled: isQueueEnabled(),
    totalToday: totalToday.value,
    completedToday: completed.value,
    failedToday: failed.value,
    active: metrics.reduce((sum, metric) => sum + metric.active, 0),
    delayed: metrics.reduce((sum, metric) => sum + metric.delayed, 0),
    waiting: metrics.reduce((sum, metric) => sum + metric.waiting, 0),
    metrics
  };
}

export async function getQueueMetricsList() {
  return Promise.all(getAllQueueNames().map((name) => getQueueMetrics(name as QueueName)));
}

export async function listJobLogs(context: JobsContext, rawFilters: Record<string, unknown> = {}) {
  const filters = jobLogFiltersSchema.parse(rawFilters);
  const agencyId = context.userRole === "SUPER_ADMIN" ? filters.agencyId : context.agencyId;
  return listLogs({ ...filters, agencyId });
}

export async function listFailedJobs(context: JobsContext, rawFilters: Record<string, unknown> = {}) {
  const filters = jobLogFiltersSchema.parse(rawFilters);
  const agencyId = context.userRole === "SUPER_ADMIN" ? filters.agencyId : context.agencyId;
  return listFailedJobLogs({ ...filters, agencyId });
}

export async function getAgencyJobLogs(context: JobsContext, rawFilters: Record<string, unknown> = {}) {
  if (context.userRole === "SUPER_ADMIN" || !context.agencyId) return [];
  return listLogs({ ...jobLogFiltersSchema.parse(rawFilters), agencyId: context.agencyId });
}

export async function retryFailedJob(context: JobsContext, rawData: Record<string, unknown>) {
  const data = retryJobSchema.parse(rawData);
  const [log] = await db.select().from(jobLogs).where(eq(jobLogs.id, data.jobLogId)).limit(1);
  if (!log) throw new Error("Job log not found.");
  if (log.status !== "FAILED") throw new Error("Only failed jobs can be retried.");
  if (context.userRole !== "SUPER_ADMIN") {
    if (!context.agencyId || log.agencyId !== context.agencyId) throw new Error("Tenant access denied.");
    if (!["reportQueue", "pdfQueue", "whatsappQueue"].includes(log.queueName)) throw new Error("This job type cannot be retried by agency users.");
  }

  await db.update(jobLogs).set({ status: "RETRIED", updatedAt: new Date() }).where(eq(jobLogs.id, log.id));
  const queued = await addJob(log.queueName as QueueName, log.jobName as never, log.payload as Record<string, unknown>);
  await createAuditLog({
    agencyId: log.agencyId,
    userId: context.userId,
    action: JOB_AUDIT_EVENTS.RETRIED,
    entityType: "Job",
    entityId: log.id,
    newValues: { queueName: log.queueName, jobName: log.jobName, retry: queued }
  });
  return queued;
}

export async function getJobStatus(context: JobsContext, jobId: string) {
  const conditions: SQL[] = [or(eq(jobLogs.id, jobId), eq(jobLogs.jobId, jobId))!];
  if (context.userRole !== "SUPER_ADMIN" && context.agencyId) conditions.push(eq(jobLogs.agencyId, context.agencyId));
  const [log] = await db.select().from(jobLogs).where(and(...conditions)).orderBy(desc(jobLogs.createdAt)).limit(1);
  return log ?? null;
}

export async function triggerCronJob(jobName: string) {
  const mapping: Record<string, QueueName> = {
    CHECK_SUBSCRIPTION_EXPIRY: "billingQueue",
    SEND_EXPIRY_WARNING: "billingQueue",
    SYNC_ALL_FASTAG_ACCOUNTS: "fastagSyncQueue",
    SYNC_ALL_GPS_VEHICLES: "gpsSyncQueue",
    NOTIFICATION_DIGEST: "notificationQueue",
    LEAD_FOLLOWUP_REMINDER: "reminderQueue",
    BOOKING_PAYMENT_REMINDER: "reminderQueue",
    TRIP_REMINDER: "reminderQueue",
    DOCUMENT_EXPIRY_REMINDER: "reminderQueue",
    CLEAN_OLD_JOB_LOGS: "cleanupQueue",
    CLEAN_OLD_NOTIFICATIONS: "cleanupQueue",
    CLEAN_TEMP_FILES: "cleanupQueue"
  };
  const queueName = mapping[jobName];
  if (!queueName) throw new Error("Unsupported cron job.");
  return addJob(queueName, jobName as never, {});
}

export async function cleanOldJobLogs(days = 90) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const deleted = await db.delete(jobLogs).where(and(lte(jobLogs.createdAt, cutoff), or(eq(jobLogs.status, "COMPLETED"), eq(jobLogs.status, "FAILED")))).returning({ id: jobLogs.id });
  return { deleted: deleted.length };
}
