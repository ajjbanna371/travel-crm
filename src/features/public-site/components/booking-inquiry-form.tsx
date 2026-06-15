"use client";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitBookingInquiryAction } from "../public.actions";
import type { PublicPackage } from "../public.types";

export function BookingInquiryForm({ pkg }: { pkg: PublicPackage }) {
  const [pending, startTransition] = useTransition();
  return <form className="grid gap-3 rounded-2xl border bg-white p-5 shadow-sm md:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const fd = new FormData(event.currentTarget); fd.set("packageSlug", pkg.slug); fd.set("destination", pkg.destination); startTransition(async () => { const result = await submitBookingInquiryAction(fd); if (!result.success) toast.error(result.error); else { toast.success(result.message); event.currentTarget.reset(); } }); }}><Input name="name" placeholder="Name" required /><Input name="mobile" placeholder="Mobile" required /><Input name="whatsapp" placeholder="WhatsApp" /><Input name="email" type="email" placeholder="Email" /><Input name="travelDate" type="date" /><Input name="pickupCity" placeholder="Pickup city" /><Input name="adults" type="number" min="1" defaultValue="2" /><Input name="children" type="number" min="0" defaultValue="0" /><Input name="budget" type="number" placeholder="Budget" /><Input name="paymentPreference" placeholder="Payment preference" /><Textarea name="customRequirement" className="md:col-span-2" rows={5} placeholder="Requirements" /><Button disabled={pending} className="md:col-span-2">{pending ? "Submitting..." : "Submit inquiry"}</Button></form>;
}
