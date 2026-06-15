import { NextRequest, NextResponse } from "next/server";
import { createAuditLog, createSecurityAuditLog, JOB_AUDIT_EVENTS } from "@/lib/audit";

export function requireCronSecret(request: NextRequest) {
  const expected = process.env.CRON_SECRET;
  const actual = request.headers.get("authorization");
  if (!expected || actual !== `Bearer ${expected}`) {
    void createSecurityAuditLog({
      action: "CRON_INVALID_SECRET",
      entityType: "Job",
      entityId: request.nextUrl.pathname,
      severity: "CRITICAL",
      metadata: {
        path: request.nextUrl.pathname
      }
    });
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

export async function auditCronTriggered(name: string, metadata: Record<string, unknown> = {}) {
  await createAuditLog({
    action: JOB_AUDIT_EVENTS.CRON_TRIGGERED,
    entityType: "Job",
    entityId: name,
    newValues: metadata,
    module: "JOB"
  });
}
