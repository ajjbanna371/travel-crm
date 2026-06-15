"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Building2, Fingerprint, Globe2, Landmark, Mail, MapPin, MessageCircle, Phone, Save, Upload, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateAgencySettingsAction, type AgencySettingsActionResult } from "./agency-settings.actions";

type AgencySettingsValues = {
  name: string;
  ownerName: string;
  ownerEmail: string | null;
  ownerPhone: string | null;
  businessEmail: string | null;
  businessPhone: string | null;
  websiteUrl: string | null;
  whatsappNumber: string | null;
  gstNumber: string | null;
  panNumber: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  logoUrl: string | null;
};

const initialState: AgencySettingsActionResult = { success: false };

export function AgencySettingsForm({ agency }: { agency: AgencySettingsValues }) {
  const [state, action] = useActionState(updateAgencySettingsAction, initialState);

  return (
    <form action={action} className="grid gap-4 rounded-lg border bg-card p-5 md:grid-cols-2">
      <Field name="name" label="Agency name" icon={Building2} defaultValue={agency.name} placeholder="Horizon Trips Pvt. Ltd." errors={state.fieldErrors?.name} />
      <Field name="ownerName" label="Owner name" icon={UserRound} defaultValue={agency.ownerName} placeholder="Aarav Mehta" errors={state.fieldErrors?.ownerName} />
      <Field name="ownerEmail" label="Owner email" type="email" icon={Mail} defaultValue={agency.ownerEmail ?? ""} placeholder="owner@agency.com" errors={state.fieldErrors?.ownerEmail} />
      <Field name="ownerPhone" label="Owner phone" icon={Phone} defaultValue={agency.ownerPhone ?? ""} placeholder="+91 98765 43210" errors={state.fieldErrors?.ownerPhone} />
      <Field name="businessEmail" label="Business email" type="email" icon={Mail} defaultValue={agency.businessEmail ?? ""} placeholder="hello@agency.com" errors={state.fieldErrors?.businessEmail} />
      <Field name="businessPhone" label="Business phone" icon={Phone} defaultValue={agency.businessPhone ?? ""} placeholder="+91 11 4000 1234" errors={state.fieldErrors?.businessPhone} />
      <Field name="websiteUrl" label="Website URL" type="url" icon={Globe2} defaultValue={agency.websiteUrl ?? ""} placeholder="https://agency.com" errors={state.fieldErrors?.websiteUrl} />
      <Field name="whatsappNumber" label="WhatsApp number" icon={MessageCircle} defaultValue={agency.whatsappNumber ?? ""} placeholder="+91 98765 43210" errors={state.fieldErrors?.whatsappNumber} />
      <Field name="gstNumber" label="GST number" icon={Landmark} defaultValue={agency.gstNumber ?? ""} placeholder="07ABCDE1234F1Z5" errors={state.fieldErrors?.gstNumber} />
      <Field name="panNumber" label="Company PAN" icon={Fingerprint} defaultValue={agency.panNumber ?? ""} placeholder="ABCDE1234F" errors={state.fieldErrors?.panNumber} />
      <Field name="city" label="City" icon={MapPin} defaultValue={agency.city ?? ""} placeholder="Jaipur" errors={state.fieldErrors?.city} />
      <Field name="state" label="State" icon={MapPin} defaultValue={agency.state ?? ""} placeholder="Rajasthan" errors={state.fieldErrors?.state} />
      <Field name="country" label="Country" icon={Globe2} defaultValue={agency.country ?? "India"} placeholder="India" errors={state.fieldErrors?.country} />

      <div>
        <Label htmlFor="logoFile">Agency logo</Label>
        <div className="relative mt-2">
          <Upload className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input id="logoFile" name="logoFile" type="file" accept="image/jpeg,image/png,image/webp" className="pl-10 file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1 file:text-sm" />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{agency.logoUrl ? "Upload a new logo only if you want to replace the current one." : "Required to complete your agency profile."}</p>
        <FieldError errors={state.fieldErrors?.logoFile} />
      </div>

      <div className="md:col-span-2">
        <Label htmlFor="address">Office address</Label>
        <div className="relative mt-2">
          <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Textarea id="address" name="address" className="min-h-28 pl-10" required defaultValue={agency.address ?? ""} placeholder="Office number, street, area, landmark" />
        </div>
        <FieldError errors={state.fieldErrors?.address} />
      </div>

      {state.message || state.error ? (
        <div className={`md:col-span-2 rounded-lg border p-3 text-sm ${state.success ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-red-200 bg-red-50 text-red-700"}`}>
          {state.message || state.error}
        </div>
      ) : null}

      <div className="md:col-span-2 flex flex-col gap-3 rounded-lg border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Complete these details so invoices, customer emails, and public pages use your agency identity.</p>
        <SubmitButton />
      </div>
    </form>
  );
}

function Field({ name, label, icon: Icon, type = "text", defaultValue, placeholder, errors }: { name: string; label: string; icon: LucideIcon; type?: string; defaultValue?: string; placeholder?: string; errors?: string[] }) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <div className="relative mt-2">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input id={name} name={name} type={type} className="pl-10" required defaultValue={defaultValue} placeholder={placeholder} />
      </div>
      <FieldError errors={errors} />
    </div>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.length ? <p className="mt-1 text-xs text-red-600">{errors[0]}</p> : null;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      <Save className="h-4 w-4" />
      {pending ? "Saving..." : "Save profile"}
    </Button>
  );
}
