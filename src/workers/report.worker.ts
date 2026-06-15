import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { startQueueWorker } from "@/workers/worker-utils";

export function startReportWorker() {
  return startQueueWorker(QUEUE_NAMES.report, [JOB_NAMES.EXPORT_REPORT_CSV, JOB_NAMES.EXPORT_REPORT_XLSX]);
}
