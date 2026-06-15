"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { rejectCustomizationAction } from "../customizations.actions";

export function CustomizationRejectDialog({ customizationId }: { customizationId: string }) {
  const [pending, startTransition] = useTransition();
  return <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); const formData = new FormData(event.currentTarget); formData.set("customizationId", customizationId); startTransition(async () => { const result = await rejectCustomizationAction(formData); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><Textarea name="adminResponse" placeholder="Rejection reason" required /><Button variant="danger" disabled={pending}>Reject request</Button></form>;
}
