import { z } from "zod";
import { JOB_NAMES, JOB_STATUSES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";

export const queueNameSchema = z.enum(Object.values(QUEUE_NAMES) as [string, ...string[]]);
export const jobNameSchema = z.enum(Object.values(JOB_NAMES) as [string, ...string[]]);
export const jobStatusSchema = z.enum(JOB_STATUSES);

export const jobLogFiltersSchema = z.object({
  agencyId: z.string().uuid().optional(),
  queueName: queueNameSchema.optional(),
  jobName: jobNameSchema.optional(),
  jobId: z.string().min(1).optional(),
  status: jobStatusSchema.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50)
});

export const retryJobSchema = z.object({
  jobLogId: z.string().uuid(),
  queueName: queueNameSchema.optional(),
  jobId: z.string().min(1).optional()
});

export const queueMetricsSchema = z.object({
  queueName: queueNameSchema.optional()
});

export const cronTriggerSchema = z.object({
  jobName: jobNameSchema,
  agencyId: z.string().uuid().optional()
});
