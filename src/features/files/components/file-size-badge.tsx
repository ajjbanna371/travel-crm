import { StatusBadge } from "@/components/ui/badge";

export function FileSizeBadge({ size }: { size: number }) {
  const mb = size / (1024 * 1024);
  return <StatusBadge tone="neutral">{mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`}</StatusBadge>;
}

