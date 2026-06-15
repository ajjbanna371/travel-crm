"use client";

import { Building2, CarFront, CalendarDays, Hash, Mail, MapPin, MessageCircle, Phone, Route, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition, type ComponentType, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createAndSendCustomerQuotationAction } from "../proforma-invoices.actions";

export function CustomerQuotationCard({ customer }: { customer: { id: string; name: string; mobile: string; whatsapp: string | null; email: string | null; businessName: string | null; preferredVehicleType: string | null; partnerType: string; preferredCommunication: string } }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    formData.set("channel", submitter?.value || "whatsapp");
    startTransition(async () => {
      const result = await createAndSendCustomerQuotationAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      if (result.data?.id) router.push(`/agency/proforma-invoices/${result.data.id}`);
    });
  }

  return (
    <Card className="rounded-2xl xl:col-span-2">
      <CardHeader className="p-4">
        <CardTitle className="text-base">Quick Quotation / Trip Plan</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 p-4 pt-0">
        <div className="grid gap-3 rounded-lg border bg-muted/20 p-4 text-sm md:grid-cols-4">
          <Info label="Customer" value={customer.name} />
          <Info label="Business" value={customer.businessName || "-"} />
          <Info label="Partner type" value={customer.partnerType.replace(/_/g, " ")} />
          <Info label="Preferred vehicle" value={customer.preferredVehicleType || "-"} />
        </div>
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-3">
          <input type="hidden" name="customerId" value={customer.id} />
          <Field label="Destination" icon={MapPin}><Input name="destination" placeholder="Goa, Manali, Udaipur..." required /></Field>
          <Field label="Pickup point" icon={Route}><Input name="pickupLocation" placeholder="Pickup address or city" /></Field>
          <Field label="Drop point" icon={MapPin}><Input name="dropLocation" placeholder="Drop city or hotel" /></Field>
          <Field label="Trip start date" icon={CalendarDays}><Input name="tripStartDate" type="date" /></Field>
          <Field label="Trip end date" icon={CalendarDays}><Input name="tripEndDate" type="date" /></Field>
          <Field label="Vehicle type" icon={CarFront}><Input name="vehicleType" placeholder="Sedan, SUV, Tempo Traveller..." defaultValue={customer.preferredVehicleType ?? ""} /></Field>
          <Field label="No. of guests" icon={Users}><Input name="noOfGuests" type="number" min="1" step="1" placeholder="2" /></Field>
          <Field label="Charges (INR)" icon={Hash}><Input name="amount" type="number" min="0" step="0.01" placeholder="25000" required /></Field>
          <Field label="Customer contact" icon={Phone}><Input value={customer.mobile} readOnly /></Field>
          <div className="md:col-span-3">
            <Label>Plan notes</Label>
            <div className="relative mt-2">
              <Building2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Textarea name="notes" className="min-h-24 pl-9" placeholder="Include route, hotel category, inclusions, exclusions, or special remarks..." />
            </div>
          </div>
          <div className="md:col-span-3 flex flex-wrap gap-2">
            <Button type="submit" value="whatsapp" disabled={pending}><MessageCircle className="h-4 w-4" /> Send WhatsApp</Button>
            <Button type="submit" variant="outline" value="email" disabled={pending}><Mail className="h-4 w-4" /> Send Email</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div>;
}

function Field({ label, children, icon: Icon }: { label: string; children: ReactNode; icon?: ComponentType<{ className?: string }> }) {
  return <div><Label>{label}</Label><div className="relative mt-2">{Icon ? <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /> : null}<div className={Icon ? "[&>input]:pl-9 [&>textarea]:pl-9" : ""}>{children}</div></div></div>;
}
