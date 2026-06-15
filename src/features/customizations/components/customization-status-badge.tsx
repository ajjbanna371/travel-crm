import { StatusBadge } from "@/components/ui/badge";
import type { CustomizationStatus } from "../customizations.types";

const tones: Record<CustomizationStatus, "neutral" | "info" | "warning" | "success" | "danger"> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  MODIFIED: "info"
};

export function CustomizationStatusBadge({ status }: { status: CustomizationStatus }) {
  return <StatusBadge tone={tones[status]}>{status.replaceAll("_", " ")}</StatusBadge>;
}
