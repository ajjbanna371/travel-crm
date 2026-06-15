import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { startQueueWorker } from "@/workers/worker-utils";

export function startGpsWorker() {
  return startQueueWorker(QUEUE_NAMES.gps, [JOB_NAMES.SYNC_GPS_VEHICLE, JOB_NAMES.SYNC_ALL_GPS_VEHICLES, JOB_NAMES.GPS_ALERT_CHECK]);
}
