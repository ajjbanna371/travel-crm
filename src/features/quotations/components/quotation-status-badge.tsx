import { StatusBadge } from "@/components/ui/badge";
import { formatQuotationStatus, QUOTATION_STATUS_TONES } from "../quotations.constants";

export function QuotationStatusBadge({ status }: { status: string }) {
  return <StatusBadge tone={QUOTATION_STATUS_TONES[status] ?? "neutral"}>{formatQuotationStatus(status)}</StatusBadge>;
}
