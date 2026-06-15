"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Globe, Hash, Mail, MapPin, MessageCircle, Phone, UserRound, ClipboardList, Building2, CarFront, Handshake } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import type { ComponentType, ReactNode } from "react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createCustomerAction, updateCustomerAction } from "../customers.actions";
import { CUSTOMER_COMMUNICATIONS, CUSTOMER_PARTNER_TYPES, CUSTOMER_STATUSES, CUSTOMER_TYPES, LEAD_SOURCES, formatCustomerEnumLabel } from "../customers.constants";
import { createCustomerSchema } from "../customers.schema";
import type { Customer } from "../customers.types";

type CustomerFormValues = z.input<typeof createCustomerSchema>;

export function CustomerForm({ customer }: { customer?: Customer }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(createCustomerSchema),
    defaultValues: {
      name: customer?.name ?? "",
      mobile: customer?.mobile ?? "",
      whatsapp: customer?.whatsapp ?? "",
      email: customer?.email ?? "",
      address: customer?.address ?? "",
      city: customer?.city ?? "",
      state: customer?.state ?? "",
      country: customer?.country ?? "India",
      idProofUrl: customer?.idProofUrl ?? "",
      businessName: customer?.businessName ?? "",
      partnerType: customer?.partnerType ?? "OTHER",
      preferredCommunication: customer?.preferredCommunication ?? "WHATSAPP",
      preferredVehicleType: customer?.preferredVehicleType ?? "",
      customerType: customer?.customerType ?? "INDIVIDUAL",
      leadSource: customer?.leadSource ?? "OTHER",
      status: customer?.status ?? "NEW",
      notes: customer?.notes ?? ""
    }
  });

  function submit(data: CustomerFormValues, addAnother = false) {
    const formData = new FormData();
    if (customer) formData.set("id", customer.id);
    Object.entries(data).forEach(([key, value]) => formData.set(key, String(value ?? "")));
    startTransition(async () => {
      const result = customer ? await updateCustomerAction(formData) : await createCustomerAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      if (addAnother && !customer) {
        form.reset();
        return;
      }
      router.push(`/agency/customers/${result.data?.id ?? customer?.id}`);
    });
  }

  return (
    <form onSubmit={form.handleSubmit((data) => submit(data))} className="space-y-4">
      <Section title="Basic Information">
        <Field label="Name" icon={UserRound} error={form.formState.errors.name?.message}><Input {...form.register("name")} placeholder="Customer name" /></Field>
        <Field label="Mobile" icon={Phone} error={form.formState.errors.mobile?.message}><Input {...form.register("mobile")} placeholder="+91 98765 43210" /></Field>
      </Section>
      <Section title="Contact Details">
        <Field label="WhatsApp" icon={MessageCircle}><Input {...form.register("whatsapp")} placeholder="Defaults to mobile if empty" /></Field>
        <Field label="Email" icon={Mail}><Input type="email" {...form.register("email")} placeholder="name@example.com" /></Field>
        <Field label="ID proof URL" icon={ClipboardList}><Input {...form.register("idProofUrl")} placeholder="https://..." /></Field>
      </Section>
      <Section title="Business / Partner Profile">
        <Field label="Business name" icon={Building2}><Input {...form.register("businessName")} placeholder="Company or agency name" /></Field>
        <Field label="Partner type" icon={Handshake}><Select {...form.register("partnerType")}><option value="">Select partner type</option>{CUSTOMER_PARTNER_TYPES.map((item) => <option key={item} value={item}>{formatCustomerEnumLabel(item)}</option>)}</Select></Field>
        <Field label="Preferred communication" icon={MessageCircle}><Select {...form.register("preferredCommunication")}><option value="">Select channel</option>{CUSTOMER_COMMUNICATIONS.map((item) => <option key={item} value={item}>{formatCustomerEnumLabel(item)}</option>)}</Select></Field>
        <Field label="Preferred vehicle type" icon={CarFront}><Input {...form.register("preferredVehicleType")} placeholder="SUV, Tempo Traveller, Bus..." /></Field>
      </Section>
      <Section title="Address">
        <div className="md:col-span-2"><Field label="Address" icon={MapPin}><Textarea {...form.register("address")} placeholder="Street, area, landmark" /></Field></div>
        <Field label="City" icon={MapPin}><Input {...form.register("city")} placeholder="City" /></Field>
        <Field label="State" icon={MapPin}><Input {...form.register("state")} placeholder="State" /></Field>
        <Field label="Country" icon={Globe}><Input {...form.register("country")} placeholder="India" /></Field>
      </Section>
      <Section title="Classification">
        <Field label="Customer type" icon={Hash}><Select {...form.register("customerType")}><option value="">Select type</option>{CUSTOMER_TYPES.map((item) => <option key={item} value={item}>{item}</option>)}</Select></Field>
        <Field label="Lead source" icon={ClipboardList}><Select {...form.register("leadSource")}><option value="">Select source</option>{LEAD_SOURCES.map((item) => <option key={item} value={item}>{item}</option>)}</Select></Field>
        <Field label="Status" icon={Hash}><Select {...form.register("status")}><option value="">Select status</option>{CUSTOMER_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}</Select></Field>
      </Section>
      <Section title="Notes">
        <div className="md:col-span-2"><Field label="Notes" icon={ClipboardList}><Textarea {...form.register("notes")} placeholder="Customer preferences, family notes, billing notes..." /></Field></div>
      </Section>
      <div className="flex flex-wrap gap-2">
        <Button disabled={pending}>{pending ? "Saving..." : "Save Customer"}</Button>
        {!customer ? <Button type="button" variant="outline" disabled={pending} onClick={form.handleSubmit((data) => submit(data, true))}>Save & Add Another</Button> : null}
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">{title}</CardTitle></CardHeader><CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-2">{children}</CardContent></Card>;
}

function Field({ label, children, error, icon: Icon }: { label: string; children: ReactNode; error?: string; icon?: ComponentType<{ className?: string }> }) {
  return <div><Label>{label}</Label><div className="relative mt-2">{Icon ? <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /> : null}<div className={Icon ? "[&>input]:pl-9 [&>textarea]:pl-9 [&>select]:pl-9" : ""}>{children}</div></div>{error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}</div>;
}
