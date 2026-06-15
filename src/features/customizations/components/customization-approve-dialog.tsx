"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { approveCustomizationAction } from "../customizations.actions";

export function CustomizationApproveDialog({ customizationId }: { customizationId: string }) {
  const [pending, startTransition] = useTransition();
  return <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); const formData = new FormData(event.currentTarget); formData.set("customizationId", customizationId); startTransition(async () => { const result = await approveCustomizationAction(formData); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><Textarea name="adminResponse" placeholder="Approval response" /><Input name="priceChange" type="number" step="0.01" placeholder="Price change, optional" /><Button disabled={pending}>Approve request</Button></form>;
}
