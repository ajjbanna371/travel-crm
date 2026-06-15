import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { startQueueWorker } from "@/workers/worker-utils";

export function startNotificationWorker() {
  return startQueueWorker(QUEUE_NAMES.notification, [
    JOB_NAMES.SEND_IN_APP_NOTIFICATION,
    JOB_NAMES.SEND_BULK_NOTIFICATION,
    JOB_NAMES.SEND_PLATFORM_NOTIFICATION,
    JOB_NAMES.NOTIFICATION_DIGEST
  ]);
}
