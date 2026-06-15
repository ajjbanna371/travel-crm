import { StatusBadge } from "@/components/ui/badge";
import { CUSTOMER_STATUS_TONES } from "../customers.constants";

export function CustomerStatusBadge({ status }: { status: string }) {
  return <StatusBadge tone={CUSTOMER_STATUS_TONES[status] ?? "neutral"}>{status}</StatusBadge>;
}
