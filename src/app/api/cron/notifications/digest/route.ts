import { NextRequest, NextResponse } from "next/server";
import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { auditCronTriggered, requireCronSecret } from "@/lib/cron";
import { addJob } from "@/lib/queue";

export async function POST(request: NextRequest) {
  const unauthorized = requireCronSecret(request);
  if (unauthorized) return unauthorized;
  await auditCronTriggered("notifications/digest");
  const job = await addJob(QUEUE_NAMES.notification, JOB_NAMES.NOTIFICATION_DIGEST, {});
  return NextResponse.json({ ok: true, job });
}
