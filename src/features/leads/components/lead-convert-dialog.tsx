"use client";
import { ArrowRightLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { convertLeadToBookingAction, convertLeadToCustomerAction } from "../leads.actions";
export function LeadConvertDialog({ leadId, packages, triggerClassName }: { leadId: string; packages: { id: string; title: string }[]; triggerClassName?: string }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function submitCustomer(formData: FormData) {
    setPending(true);
    try {
      const result = await convertLeadToCustomerAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Lead converted to customer.");
      setOpen(false);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  async function submitBooking(formData: FormData) {
    setPending(true);
    try {
      const result = await convertLeadToBookingAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Lead converted to booking inquiry.");
      setOpen(false);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return <><Button size="sm" variant="outline" className={triggerClassName} onClick={() => setOpen(true)}><ArrowRightLeft className="h-4 w-4" /> Convert</Button><Modal open={open} onOpenChange={setOpen} title="Convert lead" description="Create a customer or booking inquiry foundation from this lead."><div className="space-y-4"><form onSubmit={(event) => { event.preventDefault(); void submitCustomer(new FormData(event.currentTarget)); }} className="space-y-2"><input type="hidden" name="leadId" value={leadId} /><Button type="submit" className="w-full" disabled={pending}>Convert to customer</Button></form><form onSubmit={(event) => { event.preventDefault(); void submitBooking(new FormData(event.currentTarget)); }} className="space-y-2"><input type="hidden" name="leadId" value={leadId} /><Select name="packageId"><option value="">No package</option>{packages.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select><Button type="submit" variant="outline" className="w-full" disabled={pending}>Convert to booking inquiry</Button></form></div></Modal></>;
}
