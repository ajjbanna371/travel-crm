import { StatusBadge } from "@/components/ui/badge";
import type { FileAssetType } from "@/features/files/files.types";

export function FileTypeBadge({ type }: { type: FileAssetType | string }) {
  return <StatusBadge tone="neutral">{type.replaceAll("_", " ")}</StatusBadge>;
}

