import { StatusBadge } from "@/components/ui/badge";
import { formatLeadEnumLabel, LEAD_STATUS_TONES } from "../leads.constants";
export function LeadStatusBadge({ status }: { status: string }) { return <StatusBadge tone={LEAD_STATUS_TONES[status] ?? "neutral"}>{formatLeadEnumLabel(status)}</StatusBadge>; }
