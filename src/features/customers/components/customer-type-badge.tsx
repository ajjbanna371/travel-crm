import { StatusBadge } from "@/components/ui/badge";
import { CUSTOMER_TYPE_TONES } from "../customers.constants";

export function CustomerTypeBadge({ type }: { type: string }) {
  return <StatusBadge tone={CUSTOMER_TYPE_TONES[type] ?? "neutral"}>{type}</StatusBadge>;
}
