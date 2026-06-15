import { StatusBadge } from "@/components/ui/badge";

export function AuditEntityBadge({ entityType }: { entityType: string }) {
  return <StatusBadge tone="info">{entityType}</StatusBadge>;
}
