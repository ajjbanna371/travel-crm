import { StatusBadge } from "@/components/ui/badge";
import type { AuditSeverity } from "@/lib/audit";

export function AuditSeverityBadge({ severity }: { severity: AuditSeverity | string }) {
  const tone = severity === "CRITICAL" ? "danger" : severity === "HIGH" ? "warning" : severity === "MEDIUM" ? "info" : "neutral";
  return <StatusBadge tone={tone}>{severity}</StatusBadge>;
}
