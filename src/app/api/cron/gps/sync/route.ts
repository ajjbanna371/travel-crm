import { NextRequest, NextResponse } from "next/server";
import { JOB_NAMES, QUEUE_NAMES } from "@/features/jobs/jobs.constants";
import { auditCronTriggered, requireCronSecret } from "@/lib/cron";
import { addJob } from "@/lib/queue";

export async function POST(request: NextRequest) {
  const unauthorized = requireCronSecret(request);
  if (unauthorized) return unauthorized;
  await auditCronTriggered("gps/sync");
  const job = await addJob(QUEUE_NAMES.gps, JOB_NAMES.SYNC_ALL_GPS_VEHICLES, {});
  return NextResponse.json({ ok: true, job });
}
