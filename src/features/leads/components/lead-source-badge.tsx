import { StatusBadge } from "@/components/ui/badge";
import { formatLeadEnumLabel, LEAD_SOURCE_TONES } from "../leads.constants";
export function LeadSourceBadge({ source }: { source: string }) { return <StatusBadge tone={LEAD_SOURCE_TONES[source] ?? "neutral"}>{formatLeadEnumLabel(source)}</StatusBadge>; }
