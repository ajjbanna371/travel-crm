import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { startQueueWorker } from "@/workers/worker-utils";

export function startReminderWorker() {
  return startQueueWorker(QUEUE_NAMES.reminder, [
    JOB_NAMES.LEAD_FOLLOWUP_REMINDER,
    JOB_NAMES.BOOKING_PAYMENT_REMINDER,
    JOB_NAMES.TRIP_REMINDER,
    JOB_NAMES.DOCUMENT_EXPIRY_REMINDER
  ]);
}
