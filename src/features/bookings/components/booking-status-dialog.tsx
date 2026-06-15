"use client";
import { Save } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { BOOKING_STATUSES, TRIP_STATUSES } from "../bookings.constants";
import { updateBookingStatusAction } from "../bookings.actions";
export function BookingStatusDialog({ bookingId, bookingStatus, tripStatus }: { bookingId: string; bookingStatus: string; tripStatus: string }) {
  const [pending, startTransition] = useTransition();
  return <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); fd.set("id", bookingId); startTransition(async () => { const result = await updateBookingStatusAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><Select name="bookingStatus" defaultValue={bookingStatus} className="h-8 w-44">{BOOKING_STATUSES.map((v) => <option key={v}>{v}</option>)}</Select><Select name="tripStatus" defaultValue={tripStatus} className="h-8 w-44">{TRIP_STATUSES.map((v) => <option key={v}>{v}</option>)}</Select><Button size="sm" variant="outline" disabled={pending}><Save className="h-4 w-4" /> Status</Button></form>;
}
