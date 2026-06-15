import { Queue, type ConnectionOptions } from "bullmq";
import { getRedisConnection, getRedisStatus, isRedisConfigured } from "@/lib/redis";
import { createJobLog, markJobCompleted, markJobFailed, markJobStarted } from "@/lib/job-logger";
import { createAuditLog, JOB_AUDIT_EVENTS } from "@/lib/audit";
import { QUEUE_LABELS, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import type { JobName, JobPayload, QueueMetrics, QueueName } from "@/features/jobs/jobs.types";
import { processNamedJob } from "@/workers/handlers";

const queueInstances = new Map<QueueName, Queue>();

export const defaultJobOptions = {
  attempts: 3,
  backoff: { type: "exponential", delay: 5000 },
  removeOnComplete: 1000,
  removeOnFail: 5000
};

export function isQueueEnabled() {
  return process.env.QUEUE_ENABLED !== "false" && isRedisConfigured();
}

export function createQueue(name: QueueName) {
  if (!isQueueEnabled()) return null;
  const existing = queueInstances.get(name);
  if (existing) return existing;
  const connection = getRedisConnection();
  if (!connection) return null;
  const queue = new Queue(name, { connection: connection as unknown as ConnectionOptions, defaultJobOptions });
  queueInstances.set(name, queue);
  return queue;
}

export async function addJob(queueName: QueueName, jobName: JobName, payload: JobPayload, options: Record<string, unknown> = {}) {
  if (!isQueueEnabled()) return processImmediatelyFallback(queueName, jobName, payload);
  const queue = createQueue(queueName);
  if (!queue) return processImmediatelyFallback(queueName, jobName, payload);
  const log = await createJobLog({ agencyId: payload.agencyId ?? null, queueName, jobName, payload });
  const job = await queue.add(jobName, { ...payload, jobLogId: log.id }, { ...defaultJobOptions, ...options });
  return { mode: "queue", jobId: job.id, jobLogId: log.id, queueName, jobName };
}

export async function processImmediatelyFallback(queueName: QueueName, jobName: JobName, payload: JobPayload) {
  const log = await createJobLog({ agencyId: payload.agencyId ?? null, queueName, jobName, payload });
  await createAuditLog({
    agencyId: payload.agencyId ?? null,
    action: JOB_AUDIT_EVENTS.QUEUE_DISABLED_FALLBACK_USED,
    entityType: "Job",
    entityId: log.id,
    newValues: { queueName, jobName }
  });
  try {
    await markJobStarted(log.id, 1);
    const result = await processNamedJob(jobName, { ...payload, jobLogId: log.id });
    await markJobCompleted(log.id, toRecord(result));
    return { mode: "fallback", jobId: null, jobLogId: log.id, queueName, jobName, result };
  } catch (error) {
    await markJobFailed(log.id, error, 1);
    throw error;
  }
}

export async function getQueueMetrics(queueName: QueueName): Promise<QueueMetrics> {
  const redisStatus = await getRedisStatus();
  const disabledMetrics = {
    queueName,
    label: QUEUE_LABELS[queueName],
    enabled: isQueueEnabled(),
    redisStatus: redisStatus.status,
    waiting: 0,
    active: 0,
    completed: 0,
    failed: 0,
    delayed: 0,
    paused: 0
  };
  const queue = createQueue(queueName);
  if (!queue) return disabledMetrics;
  const counts = await queue.getJobCounts("waiting", "active", "completed", "failed", "delayed", "paused");
  return { ...disabledMetrics, ...counts };
}

export async function retryJob(queueName: QueueName, jobId: string) {
  const queue = createQueue(queueName);
  if (!queue) throw new Error("Queue is disabled or Redis is not configured.");
  const job = await queue.getJob(jobId);
  if (!job) throw new Error("BullMQ job not found.");
  await job.retry("failed");
  return { jobId: job.id, queueName };
}

export function getAllQueueNames() {
  return Object.values(QUEUE_NAMES);
}

function toRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  return { value };
}
