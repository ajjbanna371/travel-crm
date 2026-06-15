import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { startQueueWorker } from "@/workers/worker-utils";

export function startPdfWorker() {
  return startQueueWorker(QUEUE_NAMES.pdf, [JOB_NAMES.GENERATE_FINAL_ITINERARY_PDF, JOB_NAMES.REGENERATE_FINAL_ITINERARY_PDF]);
}
