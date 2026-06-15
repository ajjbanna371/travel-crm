import { StatusBadge } from "@/components/ui/badge";
import type { BookingStatus } from "../bookings.types";
const tones: Record<BookingStatus, "neutral" | "info" | "warning" | "success" | "danger"> = { INQUIRY_RECEIVED: "warning", UNDER_DISCUSSION: "info", QUOTATION_SENT: "info", CONFIRMED: "success", ADVANCE_PAID: "info", FULLY_PAID: "success", ASSIGNED: "info", ONGOING: "warning", COMPLETED: "success", CANCELLED: "danger" };
export function BookingStatusBadge({ status }: { status: BookingStatus }) { return <StatusBadge tone={tones[status]}>{status.replaceAll("_", " ")}</StatusBadge>; }
