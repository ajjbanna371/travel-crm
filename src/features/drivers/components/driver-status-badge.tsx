import { StatusBadge } from "@/components/ui/badge";
import { DRIVER_STATUS_TONES } from "../drivers.constants";
export function DriverStatusBadge({ status }: { status: string }) { return <StatusBadge tone={DRIVER_STATUS_TONES[status] ?? "neutral"}>{status}</StatusBadge>; }
