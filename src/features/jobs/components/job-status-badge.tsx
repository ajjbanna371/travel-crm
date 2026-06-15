import { StatusBadge } from "@/components/ui/badge";
import type { JobStatus } from "@/features/jobs/jobs.types";

export function JobStatusBadge({ status }: { status: JobStatus | string }) {
  const tone = status === "COMPLETED" ? "success" : status === "FAILED" ? "danger" : status === "STARTED" ? "info" : status === "RETRIED" ? "warning" : "neutral";
  return <StatusBadge tone={tone}>{status}</StatusBadge>;
}
