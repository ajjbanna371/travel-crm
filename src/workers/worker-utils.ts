import { Worker, type ConnectionOptions, type Job } from "bullmq";
import { z } from "zod";
import { getRedisConnection } from "@/lib/redis";
import { createAuditLog, JOB_AUDIT_EVENTS } from "@/lib/audit";
import { markJobCompleted, markJobFailed, markJobStarted } from "@/lib/job-logger";
import { isQueueEnabled } from "@/lib/queue";
import type { JobName, JobPayload, QueueName } from "@/features/jobs/jobs.types";
import { processNamedJob } from "@/workers/handlers";

const basePayloadSchema = z.object({
  agencyId: z.string().uuid().nullable().optional(),
  jobLogId: z.string().uuid().optional()
}).passthrough();

export function startQueueWorker(queueName: QueueName, allowedJobs: readonly JobName[]) {
  const connection = getRedisConnection();
  if (!isQueueEnabled() || !connection) {
    console.log(`[workers] ${queueName}: Redis not configured or queue disabled.`);
    return null;
  }

  const worker = new Worker(
    queueName,
    async (job: Job) => {
      const jobName = job.name as JobName;
      if (!allowedJobs.includes(jobName)) throw new Error(`Unsupported job ${job.name} for ${queueName}.`);
      const payload = basePayloadSchema.parse(job.data) as JobPayload;
      if (!payload.jobLogId) throw new Error("jobLogId is required.");
      await markJobStarted(payload.jobLogId, job.attemptsMade + 1);
      try {
        const result = await processNamedJob(jobName, payload);
        await markJobCompleted(payload.jobLogId, toRecord(result));
        return result;
      } catch (error) {
        await markJobFailed(payload.jobLogId, error, job.attemptsMade + 1);
        throw error;
      }
    },
    { connection: connection as unknown as ConnectionOptions, concurrency: 5 }
  );

  worker.on("failed", async (job, error) => {
    const jobLogId = job?.data?.jobLogId;
    if (jobLogId) await markJobFailed(jobLogId, error, job?.attemptsMade);
  });

  void createAuditLog({
    action: JOB_AUDIT_EVENTS.WORKER_STARTED,
    entityType: "Job",
    entityId: queueName,
    newValues: { queueName, allowedJobs: [...allowedJobs] }
  });
  console.log(`[workers] ${queueName}: started.`);
  return worker;
}

function toRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  return { value };
}
