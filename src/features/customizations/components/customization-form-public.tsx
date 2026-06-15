"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CUSTOMIZATION_REQUEST_TYPES } from "../customizations.constants";
import { submitPackageCustomizationAction } from "../customizations.actions";
import type { PackageAddon } from "../customizations.types";
import { CustomizationAddonsSelector } from "./customization-addons-selector";

export function CustomizationFormPublic({ packageSlug, addons }: { packageSlug: string; addons: PackageAddon[] }) {
  const [pending, startTransition] = useTransition();
  return (
    <form className="grid gap-4 rounded-2xl border bg-white p-5 shadow-sm" onSubmit={(event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const formData = new FormData(form);
      formData.set("packageSlug", packageSlug);
      startTransition(async () => {
        const result = await submitPackageCustomizationAction(formData);
        if (!result.success) toast.error(result.error);
        else { toast.success(result.message); form.reset(); }
      });
    }}>
      <div className="grid gap-3 md:grid-cols-2"><Input name="name" placeholder="Full name" required /><Input name="mobile" placeholder="Mobile number" required /><Input name="whatsapp" placeholder="WhatsApp number" /><Input name="email" type="email" placeholder="Email" /><Input name="travelDate" type="date" /><Input name="budget" type="number" placeholder="Budget" /><Input name="adults" type="number" defaultValue={2} min={1} /><Input name="children" type="number" defaultValue={0} min={0} /></div>
      <div><p className="mb-2 text-sm font-medium">Request types</p><div className="grid gap-2 md:grid-cols-3">{CUSTOMIZATION_REQUEST_TYPES.map((type) => <label key={type} className="flex items-center gap-2 rounded-lg border p-2 text-sm"><input type="checkbox" name="requestTypes" value={type} /> {type.replaceAll("_", " ")}</label>)}</div></div>
      <CustomizationAddonsSelector addons={addons} />
      <div className="grid gap-3 md:grid-cols-2"><Textarea name="extraActivityDetails" placeholder="Extra activity details" /><Textarea name="hotelUpgradePreference" placeholder="Hotel upgrade preference" /><Input name="extraDayCount" type="number" min={0} placeholder="Extra day count" /><Input name="vehicleTypePreference" placeholder="Vehicle preference" /><Textarea name="foodPreference" placeholder="Food preference" /><Select name="tourType"><option value="">Tour type</option><option value="PRIVATE_TOUR">Private tour</option><option value="GROUP_TOUR">Group tour</option></Select></div>
      <Textarea name="customSuggestion" placeholder="Custom suggestion" />
      <Textarea name="specialRequirements" placeholder="Special requirements" rows={4} />
      <Button disabled={pending}>{pending ? "Submitting..." : "Submit customization request"}</Button>
    </form>
  );
}
