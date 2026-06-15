"use client";

import { Download, Mail, MessageCircle } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { sendProformaInvoiceAction, exportProformaInvoiceAction } from "../proforma-invoices.actions";
import type { ProformaFormat } from "../proforma-invoices.types";

export function ProformaDownloadButtons({ invoiceId }: { invoiceId: string }) {
  const [pending, startTransition] = useTransition();

  function download(format: ProformaFormat) {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("id", invoiceId);
      formData.set("format", format);
      const result = await exportProformaInvoiceAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      if (!result.data) {
        toast.error("Download failed.");
        return;
      }
      const bytes = Uint8Array.from(atob(result.data.base64), (char) => char.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: result.data.mimeType }));
      const link = document.createElement("a");
      link.href = url;
      link.download = result.data.filename;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(result.message);
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {(["txt", "doc", "pdf"] as ProformaFormat[]).map((format) => (
        <Button key={format} type="button" variant="outline" disabled={pending} onClick={() => download(format)}>
          <Download className="h-4 w-4" /> {format.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}

export function ProformaShareButtons({ invoiceId }: { invoiceId: string }) {
  const [pending, startTransition] = useTransition();

  function send(channel: "whatsapp" | "email") {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("id", invoiceId);
      formData.set("channel", channel);
      const result = await sendProformaInvoiceAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" disabled={pending} onClick={() => send("whatsapp")}><MessageCircle className="h-4 w-4" /> WhatsApp</Button>
      <Button type="button" variant="outline" disabled={pending} onClick={() => send("email")}><Mail className="h-4 w-4" /> Email</Button>
    </div>
  );
}
