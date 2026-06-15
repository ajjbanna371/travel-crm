import { StatusBadge } from "@/components/ui/badge";
import type { TripStatus } from "../bookings.types";
export function TripStatusBadge({ status }: { status: TripStatus }) { return <StatusBadge tone={status === "TRIP_COMPLETED" ? "success" : status === "NOT_STARTED" ? "neutral" : "info"}>{status.replaceAll("_", " ")}</StatusBadge>; }
