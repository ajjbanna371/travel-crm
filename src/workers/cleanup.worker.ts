import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { startQueueWorker } from "@/workers/worker-utils";

export function startCleanupWorker() {
  return startQueueWorker(QUEUE_NAMES.cleanup, [JOB_NAMES.CLEAN_OLD_JOB_LOGS, JOB_NAMES.CLEAN_OLD_NOTIFICATIONS, JOB_NAMES.CLEAN_TEMP_FILES]);
}
