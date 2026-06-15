import { NextRequest, NextResponse } from "next/server";
import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { auditCronTriggered, requireCronSecret } from "@/lib/cron";
import { addJob } from "@/lib/queue";

export async function POST(request: NextRequest) {
  const unauthorized = requireCronSecret(request);
  if (unauthorized) return unauthorized;
  await auditCronTriggered("cleanup");
  const jobs = await Promise.all([
    addJob(QUEUE_NAMES.cleanup, JOB_NAMES.CLEAN_OLD_JOB_LOGS, {}),
    addJob(QUEUE_NAMES.cleanup, JOB_NAMES.CLEAN_OLD_NOTIFICATIONS, {}),
    addJob(QUEUE_NAMES.cleanup, JOB_NAMES.CLEAN_TEMP_FILES, {})
  ]);
  return NextResponse.json({ ok: true, jobs });
}
