import { NextRequest, NextResponse } from "next/server";
import { getTenantContext } from "@/lib/tenant";
import { retryFailedJob } from "@/features/jobs/jobs.service";

export async function POST(request: NextRequest) {
  const context = await getTenantContext();
  if (!context) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const result = await retryFailedJob(context, body);
  return NextResponse.json({ ok: true, result });
}
