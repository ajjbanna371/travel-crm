"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Hash, Mail, MapPin, MessageCircle, Phone, Users, IndianRupee, UserRound, ClipboardList, CarFront, Route, Clock3, Globe2, Gift } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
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
import { createLeadAction, updateLeadAction } from "../leads.actions";
import { formatLeadEnumLabel, isLeadStatus, LEAD_SOURCES, LEAD_STATUSES } from "../leads.constants";
import { createLeadSchema } from "../leads.schema";
import type { Lead } from "../leads.types";

type Values = z.input<typeof createLeadSchema>;
type Staff = { id: string; name: string; email: string };
export function LeadForm({ lead, staff, defaultSource = "OTHER" }: { lead?: Lead; staff: Staff[]; defaultSource?: Values["source"] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<Values>({ resolver: zodResolver(createLeadSchema), defaultValues: {
    name: lead?.name ?? "", phone: lead?.phone ?? "", whatsapp: lead?.whatsapp ?? "", email: lead?.email ?? "", destination: lead?.destination ?? "", pickupLocation: lead?.pickupLocation ?? "", dropLocation: lead?.dropLocation ?? "",
    travelDate: lead?.travelDate?.toISOString().slice(0, 10) ?? "", tripEndDate: lead?.tripEndDate?.toISOString().slice(0, 10) ?? "", vehicleType: lead?.vehicleType ?? "", persons: lead?.persons ?? 1, adults: lead?.adults ?? lead?.persons ?? 1, children: lead?.children ?? 0, budget: lead?.budget ?? "", source: lead?.source ?? defaultSource, assignedStaffId: lead?.assignedStaffId ?? "",
    status: isLeadStatus(lead?.status) ? lead.status : "NEW", websitePage: lead?.websitePage ?? "", websiteFormName: lead?.websiteFormName ?? "", requestedBenefits: lead?.requestedBenefits ?? "", followUpDate: lead?.followUpDate?.toISOString().slice(0, 10) ?? "", notes: lead?.notes ?? ""
  }});
  function submit(data: Values, again = false) {
    const fd = new FormData();
    if (lead) fd.set("id", lead.id);
    Object.entries(data).forEach(([k, v]) => fd.set(k, v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? "")));
    startTransition(async () => {
      const result = lead ? await updateLeadAction(fd) : await createLeadAction(fd);
      if (!result.success) { toast.error(result.error); return; }
      toast.success(result.message);
      if (again && !lead) { form.reset(); return; }
      router.push(`/agency/leads/${result.data?.id ?? lead?.id}`);
    });
  }
  return <form onSubmit={form.handleSubmit((d) => submit(d), () => toast.error("Please fill the required lead fields."))} className="space-y-4">
    <Section title="Basic Information"><Field label="Customer name" icon={UserRound}><Input {...form.register("name")} placeholder="Enter customer full name" /></Field><Field label="Email ID" icon={Mail}><Input type="email" {...form.register("email")} placeholder="client@example.com" /></Field><Field label="Phone number" icon={Phone}><Input {...form.register("phone")} placeholder="+91 98765 43210" /></Field><Field label="WhatsApp number" icon={MessageCircle}><Input {...form.register("whatsapp")} placeholder="WhatsApp number if different" /></Field></Section>
    <Section title="Travel Requirement"><Field label="Travel destination" icon={MapPin}><Input {...form.register("destination")} placeholder="Goa, Kerala, Manali..." /></Field><Field label="Pickup point" icon={Route}><Input {...form.register("pickupLocation")} placeholder="Pickup city, hotel, airport or address" /></Field><Field label="Drop point" icon={MapPin}><Input {...form.register("dropLocation")} placeholder="Drop city, hotel, airport or address" /></Field><Field label="Travel date" icon={CalendarDays}><Input type="date" {...form.register("travelDate" as never)} /></Field><Field label="Trip end date" icon={CalendarDays}><Input type="date" {...form.register("tripEndDate" as never)} /></Field><Field label="Vehicle type" icon={CarFront}><Input {...form.register("vehicleType")} placeholder="Sedan, SUV, Tempo Traveller..." /></Field><Field label="Budget" icon={IndianRupee}><Input type="number" {...form.register("budget")} placeholder="50000" /></Field><Field label="Number of adults" icon={Users}><Input type="number" min={1} {...form.register("adults")} placeholder="2" /></Field><Field label="Number of children" icon={Users}><Input type="number" min={0} {...form.register("children")} placeholder="0" /></Field></Section>
    <Section title="Website Lead Details"><Field label="Website page" icon={Globe2}><Input {...form.register("websitePage")} placeholder="/packages/goa-honeymoon or landing page URL" /></Field><Field label="Website form name" icon={ClipboardList}><Input {...form.register("websiteFormName")} placeholder="Homepage inquiry, package CTA, contact form..." /></Field><div className="md:col-span-2"><Field label="Requested client benefits" icon={Gift}><Textarea {...form.register("requestedBenefits")} placeholder="Benefits requested by the client, inclusions, offers, upgrades, special assistance..." /></Field></div></Section>
    <Section title="Lead Management"><Field label="Source" icon={ClipboardList}><Select {...form.register("source")}><option value="">Select source</option>{LEAD_SOURCES.map((v) => <option key={v} value={v}>{formatLeadEnumLabel(v)}</option>)}</Select></Field><Field label="Status" icon={Hash}><Select {...form.register("status")}><option value="">Select status</option>{LEAD_STATUSES.map((v) => <option key={v} value={v}>{formatLeadEnumLabel(v)}</option>)}</Select></Field><Field label="Lead added date" icon={Clock3}><Input readOnly value={lead?.createdAt ? lead.createdAt.toLocaleDateString("en-IN") : new Date().toLocaleDateString("en-IN")} /></Field><Field label="Assigned staff" icon={UserRound}><Select {...form.register("assignedStaffId")}><option value="">Unassigned</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field></Section>
    <Section title="Note / Description"><div className="md:col-span-2"><Field label="Notes" icon={ClipboardList}><Textarea {...form.register("notes")} placeholder="Add requirement details, remarks, objections, or next action..." /></Field></div></Section>
    <div className="flex gap-2"><Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save Lead"}</Button>{!lead ? <Button type="button" variant="outline" onClick={form.handleSubmit((d) => submit(d, true), () => toast.error("Please fill the required lead fields."))}>Save & Add Another</Button> : null}<Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button></div>
  </form>;
}
function Section({ title, children }: { title: string; children: ReactNode }) { return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">{title}</CardTitle></CardHeader><CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-2">{children}</CardContent></Card>; }
function Field({ label, children, icon: Icon }: { label: string; children: ReactNode; icon?: ComponentType<{ className?: string }> }) {
  return <div><Label>{label}</Label><div className="relative mt-2">{Icon ? <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /> : null}<div className={Icon ? "[&>input]:pl-9 [&>textarea]:pl-9 [&>select]:pl-9" : ""}>{children}</div></div></div>;
}
