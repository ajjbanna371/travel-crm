"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { modifyCustomizationAction } from "../customizations.actions";

export function CustomizationModifyDialog({ customizationId, requestDetails }: { customizationId: string; requestDetails: Record<string, unknown> }) {
  const [pending, startTransition] = useTransition();
  return <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); const formData = new FormData(event.currentTarget); formData.set("customizationId", customizationId); startTransition(async () => { const result = await modifyCustomizationAction(formData); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><Textarea name="requestDetails" defaultValue={JSON.stringify(requestDetails, null, 2)} rows={6} /><Textarea name="adminResponse" placeholder="Modification response" required /><Input name="priceChange" type="number" step="0.01" placeholder="Price change, optional" /><Button disabled={pending}>Save modification</Button></form>;
}
