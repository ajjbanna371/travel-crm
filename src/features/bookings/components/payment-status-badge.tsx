import { StatusBadge } from "@/components/ui/badge";
import type { PaymentStatus } from "../bookings.types";
const tones: Record<PaymentStatus, "neutral" | "info" | "warning" | "success" | "danger"> = { PENDING: "warning", PARTIAL: "info", PAID: "success", REFUNDED: "neutral", FAILED: "danger" };
export function PaymentStatusBadge({ status }: { status: PaymentStatus }) { return <StatusBadge tone={tones[status]}>{status}</StatusBadge>; }
