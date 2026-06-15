import { StatusBadge } from "@/components/ui/badge";
import { PACKAGE_STATUS_LABELS } from "../packages.constants";
import type { PackageStatus } from "../packages.types";

const tones: Record<PackageStatus, "neutral" | "success" | "warning" | "info"> = {
  DRAFT: "neutral",
  PUBLISHED: "success",
  UNPUBLISHED: "warning",
  ARCHIVED: "info"
};

export function PackageStatusBadge({ status }: { status: PackageStatus }) {
  return <StatusBadge tone={tones[status]}>{PACKAGE_STATUS_LABELS[status]}</StatusBadge>;
}
