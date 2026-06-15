"use client";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitCustomPackageRequestAction } from "../public.actions";

export function CustomPackageRequestForm() {
  const [pending, startTransition] = useTransition();
  return <form className="grid gap-3 rounded-2xl border bg-white p-5 shadow-sm md:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const form = event.currentTarget; startTransition(async () => { const result = await submitCustomPackageRequestAction(new FormData(form)); if (!result.success) toast.error(result.error); else { toast.success(result.message); form.reset(); } }); }}><Input name="name" placeholder="Name" required /><Input name="mobile" placeholder="Mobile" required /><Input name="whatsapp" placeholder="WhatsApp" /><Input name="email" type="email" placeholder="Email" /><Input name="destination" placeholder="Destination" required /><Input name="travelDate" type="date" /><Input name="adults" type="number" min="1" defaultValue="2" /><Input name="children" type="number" min="0" defaultValue="0" /><Input name="budget" type="number" placeholder="Budget" /><Input name="numberOfDays" type="number" placeholder="Number of days" /><Input name="preferredHotelType" placeholder="Hotel type" /><Input name="vehiclePreference" placeholder="Vehicle preference" /><Input name="foodPreference" placeholder="Food preference" /><Textarea name="customRequirement" className="md:col-span-2" rows={5} placeholder="Custom requirements" /><Button disabled={pending} className="md:col-span-2">{pending ? "Submitting..." : "Request custom package"}</Button></form>;
}
