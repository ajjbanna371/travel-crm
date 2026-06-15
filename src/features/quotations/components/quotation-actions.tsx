"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { reviseQuotationAction, sendQuotationAction, updateQuotationStatusAction } from "../quotations.actions";

export function QuotationActions({ quotationId, status }: { quotationId: string; status: string }) {
  const [pending, startTransition] = useTransition();
  function run(action: (fd: FormData) => Promise<{ success: boolean; message?: string; error?: string }>, entries: Record<string, string>) {
    const fd = new FormData();
    Object.entries(entries).forEach(([key, value]) => fd.set(key, value));
    startTransition(async () => {
      const result = await action(fd);
      result.success ? toast.success(result.message) : toast.error(result.error);
    });
  }
  return <div className="flex flex-wrap gap-2">
    <Button size="sm" disabled={pending} onClick={() => run(sendQuotationAction, { id: quotationId, channel: "email" })}>Send Email</Button>
    <Button size="sm" variant="outline" disabled={pending} onClick={() => run(sendQuotationAction, { id: quotationId, channel: "whatsapp" })}>Send WhatsApp</Button>
    <Button size="sm" variant="outline" disabled={pending} onClick={() => run(reviseQuotationAction, { id: quotationId })}>Revise</Button>
    <Button size="sm" variant="outline" disabled={pending || status === "ACCEPTED"} onClick={() => run(updateQuotationStatusAction, { id: quotationId, status: "ACCEPTED" })}>Accepted</Button>
    <Button size="sm" variant="outline" disabled={pending || status === "REJECTED"} onClick={() => run(updateQuotationStatusAction, { id: quotationId, status: "REJECTED" })}>Rejected</Button>
    <Button size="sm" variant="outline" disabled={pending || status === "EXPIRED"} onClick={() => run(updateQuotationStatusAction, { id: quotationId, status: "EXPIRED" })}>Expired</Button>
  </div>;
}
