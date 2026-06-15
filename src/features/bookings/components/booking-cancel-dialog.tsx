"use client";
import { XCircle } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cancelBookingAction } from "../bookings.actions";
export function BookingCancelDialog({ bookingId }: { bookingId: string }) {
  const [pending, startTransition] = useTransition();
  return <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); fd.set("id", bookingId); startTransition(async () => { const result = await cancelBookingAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><Textarea name="cancellationReason" rows={2} placeholder="Cancellation reason" required /><Button size="sm" variant="outline" disabled={pending}><XCircle className="h-4 w-4" /> Cancel booking</Button></form>;
}
