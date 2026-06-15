import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { startQueueWorker } from "@/workers/worker-utils";

export function startFastagWorker() {
  return startQueueWorker(QUEUE_NAMES.fastag, [JOB_NAMES.SYNC_FASTAG_ACCOUNT, JOB_NAMES.SYNC_ALL_FASTAG_ACCOUNTS, JOB_NAMES.FASTAG_LOW_BALANCE_CHECK]);
}
