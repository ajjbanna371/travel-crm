import { NextRequest, NextResponse } from "next/server";
import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { auditCronTriggered, requireCronSecret } from "@/lib/cron";
import { addJob } from "@/lib/queue";

export async function POST(request: NextRequest) {
  const unauthorized = requireCronSecret(request);
  if (unauthorized) return unauthorized;
  await auditCronTriggered("reminders/followups");
  const jobs = await Promise.all([
    addJob(QUEUE_NAMES.reminder, JOB_NAMES.LEAD_FOLLOWUP_REMINDER, {}),
    addJob(QUEUE_NAMES.reminder, JOB_NAMES.BOOKING_PAYMENT_REMINDER, {}),
    addJob(QUEUE_NAMES.reminder, JOB_NAMES.TRIP_REMINDER, {}),
    addJob(QUEUE_NAMES.reminder, JOB_NAMES.DOCUMENT_EXPIRY_REMINDER, {})
  ]);
  return NextResponse.json({ ok: true, jobs });
}
