import { NextRequest, NextResponse } from "next/server";
import { getTenantContext } from "@/lib/tenant";
import { getJobStatus } from "@/features/jobs/jobs.service";

export async function GET(request: NextRequest) {
  const context = await getTenantContext();
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const jobId = request.nextUrl.searchParams.get("jobId");
  if (!jobId) return NextResponse.json({ error: "jobId is required" }, { status: 400 });
  const job = await getJobStatus(context, jobId);
  return NextResponse.json({ ok: true, job });
}
