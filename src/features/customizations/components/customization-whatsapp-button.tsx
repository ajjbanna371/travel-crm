"use client";

import { useTransition } from "react";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { sendCustomizationWhatsappAction } from "../customizations.actions";

export function CustomizationWhatsappButton({ customizationId }: { customizationId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button size="sm" variant="outline" disabled={pending} onClick={() => startTransition(async () => {
      const formData = new FormData();
      formData.set("customizationId", customizationId);
      const result = await sendCustomizationWhatsappAction(formData);
      if (!result.success) toast.error(result.error);
      else toast.success(result.message);
    })}>
      <MessageCircle className="h-4 w-4" /> WhatsApp
    </Button>
  );
}
