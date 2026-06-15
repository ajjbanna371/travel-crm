import { StatusBadge } from "@/components/ui/badge";

export function GpsStatusBadge({ active }: { active: boolean }) {
  return <StatusBadge tone={active ? "success" : "neutral"}>{active ? "Active" : "Inactive"}</StatusBadge>;
}

export function GpsFreshnessBadge({ stale }: { stale: boolean }) {
  return <StatusBadge tone={stale ? "warning" : "success"}>{stale ? "Stale" : "Fresh"}</StatusBadge>;
}
