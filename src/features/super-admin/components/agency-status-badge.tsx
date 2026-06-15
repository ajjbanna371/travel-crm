import { StatusBadge } from "@/components/ui/badge";
import type { AgencyStatus } from "../super-admin.types";

const toneByStatus: Record<AgencyStatus, "success" | "warning" | "danger" | "neutral"> = {
  PENDING: "warning",
  ACTIVE: "success",
  INACTIVE: "neutral",
  SUSPENDED: "danger",
  EXPIRED: "warning",
  REJECTED: "danger"
};

export function AgencyStatusBadge({ status }: { status: AgencyStatus }) {
  return <StatusBadge tone={toneByStatus[status]}>{status.replace("_", " ")}</StatusBadge>;
}
