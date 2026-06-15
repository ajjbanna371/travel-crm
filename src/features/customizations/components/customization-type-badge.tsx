import { StatusBadge } from "@/components/ui/badge";

export function CustomizationTypeBadge({ type }: { type: string }) {
  return <StatusBadge tone="neutral">{type.replaceAll("_", " ")}</StatusBadge>;
}
