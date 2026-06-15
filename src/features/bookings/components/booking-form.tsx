"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BOOKING_STATUSES, PAYMENT_STATUSES, TRIP_STATUSES } from "../bookings.constants";
import { createBookingSchema } from "../bookings.schema";
import { createBookingAction, updateBookingAction } from "../bookings.actions";
import type { BookingDetail } from "../bookings.types";
type Values = z.input<typeof createBookingSchema>;
type BookingFormProps = {
  booking?: BookingDetail;
  prefill?: {
    customerId?: string;
    travelDate?: string;
    returnDate?: string;
    passengers?: number;
    adults?: number;
    children?: number;
    pickupLocation?: string;
    dropLocation?: string;
    notes?: string;
  };
  customers: { id: string; name: string; mobile: string }[];
  packages: { id: string; title: string; finalPrice: string | null }[];
  customItineraries: { id: string; title: string; duration: string | null; destinationCovered: string | null; status: string }[];
  drivers: { id: string; name: string; mobile: string; status: string; assignedVehicleId: string | null }[];
  vehicles: { id: string; name: string; number: string; status: string }[];
  staff: { id: string; name: string }[];
};
export function BookingForm({ booking, prefill, customers, packages, customItineraries, drivers, vehicles, staff }: BookingFormProps) {
  const router = useRouter(); const [pending, startTransition] = useTransition();
  const form = useForm<Values>({ resolver: zodResolver(createBookingSchema), defaultValues: { customerId: booking?.customerId ?? prefill?.customerId ?? "", packageId: booking?.packageId ?? "", finalItineraryId: booking?.finalItineraryId ?? "", travelDate: booking?.travelDate?.toISOString().slice(0,10) ?? prefill?.travelDate ?? "", returnDate: booking?.returnDate?.toISOString().slice(0,10) ?? prefill?.returnDate ?? "", passengers: booking?.passengers ?? prefill?.passengers ?? 1, adults: booking?.adults ?? prefill?.adults ?? prefill?.passengers ?? 1, children: booking?.children ?? prefill?.children ?? 0, pickupLocation: booking?.pickupLocation ?? prefill?.pickupLocation ?? "", dropLocation: booking?.dropLocation ?? prefill?.dropLocation ?? "", selectedVehicleCategoryId: booking?.selectedVehicleCategoryId ?? "", assignedDriverId: booking?.assignedDriverId ?? "", assignedVehicleId: booking?.assignedVehicleId ?? "", assignedStaffId: booking?.assignedStaffId ?? "", bookingAmount: Number(booking?.bookingAmount ?? 0), advanceAmount: Number(booking?.advanceAmount ?? 0), pendingAmount: Number(booking?.pendingAmount ?? 0), paymentStatus: booking?.paymentStatus ?? "PENDING", bookingStatus: booking?.bookingStatus ?? "INQUIRY_RECEIVED", tripStatus: booking?.tripStatus ?? "NOT_STARTED", notes: booking?.notes ?? prefill?.notes ?? "" } });
  function submit(data: Values) {
    const fd = new FormData();
    if (booking) fd.set("id", booking.id);
    Object.entries(data).forEach(([k,v]) => fd.set(k, String(v ?? "")));
    startTransition(async () => {
      const result = booking ? await updateBookingAction(fd) : await createBookingAction(fd);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      router.push(`/agency/bookings/${result.data?.id ?? booking?.id}`);
    });
  }
  return <form onSubmit={form.handleSubmit(submit)} className="space-y-4"><Section title="Customer"><Field label="Customer"><Select {...form.register("customerId")}><option value="">Select customer</option>{customers.map(c => <option key={c.id} value={c.id}>{c.name} - {c.mobile}</option>)}</Select></Field></Section><Section title="Travel Product"><Field label="Tour package (optional)"><Select {...form.register("packageId")}><option value="">No tour package</option>{packages.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</Select></Field><Field label="Custom itinerary (optional)"><Select {...form.register("finalItineraryId")}><option value="">No custom itinerary</option>{customItineraries.map(i => <option key={i.id} value={i.id}>{i.title}{i.duration ? ` - ${i.duration}` : ""}</option>)}</Select></Field></Section><Section title="Trip Details"><Field label="Travel date / Trip start date"><Input type="date" {...form.register("travelDate")} /></Field><Field label="Return date / Trip end date"><Input type="date" {...form.register("returnDate")} /></Field><Field label="Passengers"><Input type="number" {...form.register("passengers")} /></Field><Field label="Adults"><Input type="number" {...form.register("adults")} /></Field><Field label="Children"><Input type="number" {...form.register("children")} /></Field><Field label="Pickup"><Input {...form.register("pickupLocation")} /></Field><Field label="Drop"><Input {...form.register("dropLocation")} /></Field></Section><Section title="Driver And Vehicle"><Field label="Driver"><Select {...form.register("assignedDriverId")}><option value="">Select driver</option>{drivers.map(d => <option key={d.id} value={d.id}>{d.name} - {d.mobile} - {d.status}</option>)}</Select></Field><Field label="Vehicle"><Select {...form.register("assignedVehicleId")}><option value="">Select vehicle</option>{vehicles.map(v => <option key={v.id} value={v.id}>{v.name} - {v.number} - {v.status}</option>)}</Select></Field></Section><Section title="Pricing"><Field label="Booking amount"><Input type="number" {...form.register("bookingAmount")} /></Field><Field label="Advance/Paid"><Input type="number" {...form.register("advanceAmount")} /></Field><Field label="Pending"><Input type="number" {...form.register("pendingAmount")} /></Field><Field label="Payment status"><Select {...form.register("paymentStatus")}>{PAYMENT_STATUSES.map(v => <option key={v}>{v}</option>)}</Select></Field></Section><Section title="Management"><Field label="Assigned staff"><Select {...form.register("assignedStaffId")}><option value="">Unassigned</option>{staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field><Field label="Booking status"><Select {...form.register("bookingStatus")}>{BOOKING_STATUSES.map(v => <option key={v}>{v}</option>)}</Select></Field><Field label="Trip status"><Select {...form.register("tripStatus")}>{TRIP_STATUSES.map(v => <option key={v}>{v}</option>)}</Select></Field><div className="md:col-span-2"><Field label="Notes"><Textarea rows={5} {...form.register("notes")} /></Field></div></Section><div className="flex gap-2"><Button disabled={pending}>{pending ? "Saving..." : "Save Booking"}</Button><Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button></div></form>;
}
function Section({ title, children }: { title: string; children: React.ReactNode }) { return <Card className="rounded-xl"><CardHeader className="p-4"><CardTitle className="text-base">{title}</CardTitle></CardHeader><CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-2">{children}</CardContent></Card>; }
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>; }
