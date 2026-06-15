"use client";

import { useState, useTransition } from "react";
import { XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { rejectAgencyAction } from "../super-admin.actions";

export function AgencyRejectionDialog({ agencyId }: { agencyId: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    startTransition(async () => {
      const result = await rejectAgencyAction(formData);
      if (!result.success) {
        toast.error(result.error ?? "Could not reject agency.");
        return;
      }
      toast.success(result.message ?? "Agency rejected.");
      setOpen(false);
    });
  }

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}><XCircle className="h-4 w-4" /> Reject</Button>
      <Modal open={open} onOpenChange={setOpen} title="Reject agency" description="A rejection reason is required and will be stored in the audit trail.">
        <form action={submit} className="space-y-4">
          <input type="hidden" name="id" value={agencyId} />
          <Textarea name="reason" minLength={5} required placeholder="Reason for rejection" />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>Cancel</Button>
            <Button variant="danger" disabled={pending}>{pending ? "Rejecting..." : "Reject agency"}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
