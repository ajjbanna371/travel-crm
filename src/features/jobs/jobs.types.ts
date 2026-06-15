import type { JOB_NAMES, JOB_STATUSES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import type { AnyTenantContext } from "@/lib/tenant";

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];
export type JobName = (typeof JOB_NAMES)[keyof typeof JOB_NAMES];
export type JobStatus = (typeof JOB_STATUSES)[number];
export type JobPayload = Record<string, unknown> & { agencyId?: string | null; jobLogId?: string };
export type JobsContext = AnyTenantContext;

export type QueueMetrics = {
  queueName: QueueName;
  label: string;
  enabled: boolean;
  redisStatus: string;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: number;
};
