import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { startQueueWorker } from "@/workers/worker-utils";

export function startBillingWorker() {
  return startQueueWorker(QUEUE_NAMES.billing, [JOB_NAMES.CHECK_SUBSCRIPTION_EXPIRY, JOB_NAMES.SEND_EXPIRY_WARNING, JOB_NAMES.CREATE_USAGE_SNAPSHOT]);
}
