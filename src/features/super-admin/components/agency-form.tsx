import {
  BadgeIndianRupee,
  Building2,
  CalendarDays,
  Fingerprint,
  Globe2,
  Landmark,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ModuleKey } from "@/db/schema";
import { createAgencyAction } from "../super-admin.actions";
import { AGENCY_STATUSES, DEFAULT_AGENCY_MODULES, SUPER_ADMIN_MODULES } from "../super-admin.constants";

const formAction = createAgencyAction as unknown as (formData: FormData) => Promise<void>;

type Plan = { id: string; name: string; isActive: boolean };
type AgencyFormDefaults = {
  name?: string;
  slug?: string;
  ownerName?: string;
  ownerEmail?: string;
  ownerPhone?: string;
  logoUrl?: string;
  businessEmail?: string;
  businessPhone?: string;
  websiteUrl?: string;
  whatsappNumber?: string;
  gstNumber?: string;
  panNumber?: string;
  city?: string;
  state?: string;
  country?: string;
  address?: string;
  status?: (typeof AGENCY_STATUSES)[number];
};

export function AgencyForm({ plans, defaults, defaultModules }: { plans: Plan[]; defaults?: AgencyFormDefaults; defaultModules?: ModuleKey[] }) {
  const checkedModules = defaultModules ?? DEFAULT_AGENCY_MODULES;
  return (
    <Card className="rounded-lg">
      <CardHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-base">Manual Agency Creation</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <form action={formAction} className="grid gap-4 md:grid-cols-2">
          <Field name="name" label="Agency name" icon={Building2} defaultValue={defaults?.name} placeholder="Horizon Trips Pvt. Ltd." />
          <Field name="ownerName" label="Owner name" icon={UserRound} defaultValue={defaults?.ownerName} placeholder="Aarav Mehta" />
          <Field name="ownerEmail" label="Owner email" type="email" icon={Mail} defaultValue={defaults?.ownerEmail} placeholder="owner@agency.com" />
          <Field name="ownerPhone" label="Owner phone" icon={Phone} defaultValue={defaults?.ownerPhone} placeholder="+91 98765 43210" />
          <div>
            <Label htmlFor="logoFile">Agency logo</Label>
            <div className="relative mt-2">
              <Upload className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="logoFile" name="logoFile" type="file" accept="image/jpeg,image/png,image/webp" className="pl-10 file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1 file:text-sm" />
            </div>
          </div>
          <Field name="businessEmail" label="Business email" type="email" icon={Mail} required={false} defaultValue={defaults?.businessEmail} placeholder="hello@agency.com" />
          <Field name="businessPhone" label="Business phone" icon={Phone} required={false} defaultValue={defaults?.businessPhone} placeholder="+91 11 4000 1234" />
          <Field name="websiteUrl" label="Website URL" type="url" icon={Globe2} required={false} defaultValue={defaults?.websiteUrl} placeholder="https://agency.com" />
          <Field name="whatsappNumber" label="WhatsApp number" icon={MessageCircle} required={false} defaultValue={defaults?.whatsappNumber} placeholder="+91 98765 43210" />
          <Field name="gstNumber" label="GST number" icon={Landmark} required={false} defaultValue={defaults?.gstNumber} placeholder="07ABCDE1234F1Z5" />
          <Field name="panNumber" label="Company PAN" icon={Fingerprint} required={false} defaultValue={defaults?.panNumber} placeholder="ABCDE1234F" />
          <Field name="city" label="City" icon={MapPin} required={false} defaultValue={defaults?.city} placeholder="New Delhi" />
          <Field name="state" label="State" icon={MapPin} required={false} defaultValue={defaults?.state} placeholder="Delhi" />
          <Field name="country" label="Country" icon={Globe2} defaultValue={defaults?.country ?? "India"} placeholder="India" />
          <div>
            <Label>Plan</Label>
            <div className="relative mt-2">
              <BadgeIndianRupee className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Select name="planId" className="pl-10" required>
                {plans.filter((plan) => plan.isActive).map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}
              </Select>
            </div>
          </div>
          <div>
            <Label>Status</Label>
            <div className="relative mt-2">
              <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Select name="status" className="pl-10" defaultValue={defaults?.status ?? "PENDING"}>
                {AGENCY_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </Select>
            </div>
          </div>
          <Field name="trialEndsAt" label="Trial ends at" type="date" icon={CalendarDays} required={false} />
          <Field name="planExpiresAt" label="Plan expires at" type="date" icon={CalendarDays} required={false} />
          <div className="md:col-span-2">
            <Label>Office address</Label>
            <div className="relative mt-2">
              <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Textarea name="address" className="pl-10" defaultValue={defaults?.address} placeholder="Office number, street, area, landmark" />
            </div>
          </div>
          <div className="md:col-span-2">
            <Label>Enabled modules</Label>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {SUPER_ADMIN_MODULES.map((moduleKey) => (
                <label key={moduleKey} className="flex items-center gap-2 rounded-lg border p-2 text-sm transition hover:border-primary/40 hover:bg-muted/45">
                  <input type="checkbox" name="modules" value={moduleKey} defaultChecked={checkedModules.includes(moduleKey)} />
                  <Sparkles className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  {moduleKey}
                </label>
              ))}
            </div>
          </div>
          <div className="md:col-span-2 rounded-lg border bg-muted/35 p-3 text-sm text-muted-foreground">Generated agency admin password: <span className="font-medium text-foreground">Admin@123</span>. Show it only once to the agency owner.</div>
          <div className="md:col-span-2"><Button className="gap-2"><Building2 className="h-4 w-4" aria-hidden="true" /> Create agency</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({
  name,
  label,
  icon: Icon,
  type = "text",
  required = true,
  defaultValue,
  placeholder
}: {
  name: string;
  label: string;
  icon: LucideIcon;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <div className="relative mt-2">
        {type === "url" ? (
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        ) : (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        )}
        <Input id={name} name={name} type={type} className="pl-10" required={required} defaultValue={defaultValue} placeholder={placeholder} />
      </div>
    </div>
  );
}
