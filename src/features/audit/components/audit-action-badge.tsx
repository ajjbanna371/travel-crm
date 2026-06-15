import { StatusBadge } from "@/components/ui/badge";

export function AuditActionBadge({ action }: { action: string }) {
  return <StatusBadge tone="neutral">{action.replaceAll("_", " ")}</StatusBadge>;
}
