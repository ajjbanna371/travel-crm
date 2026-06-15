import { NextRequest, NextResponse } from "next/server";
import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { auditCronTriggered, requireCronSecret } from "@/lib/cron";
import { addJob } from "@/lib/queue";

export async function POST(request: NextRequest) {
  const unauthorized = requireCronSecret(request);
  if (unauthorized) return unauthorized;
  await auditCronTriggered("billing/check-expiry");
  const jobs = await Promise.all([
    addJob(QUEUE_NAMES.billing, JOB_NAMES.CHECK_SUBSCRIPTION_EXPIRY, {}),
    addJob(QUEUE_NAMES.billing, JOB_NAMES.SEND_EXPIRY_WARNING, {})
  ]);
  return NextResponse.json({ ok: true, jobs });
}
