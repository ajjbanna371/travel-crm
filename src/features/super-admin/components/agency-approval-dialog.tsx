"use client";

import { useState, useTransition } from "react";
import { CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { approveAgencyAction } from "../super-admin.actions";
import { DEFAULT_AGENCY_MODULES, SUPER_ADMIN_MODULES } from "../super-admin.constants";

export function AgencyApprovalDialog({ agencyId, plans }: { agencyId: string; plans: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    startTransition(async () => {
      const result = await approveAgencyAction(formData);
      if (!result.success) {
        toast.error(result.error ?? "Could not approve agency.");
        return;
      }
      toast.success(result.message ?? "Agency approved.");
      setOpen(false);
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} size="sm"><CheckCircle className="h-4 w-4" /> Approve</Button>
      <Modal open={open} onOpenChange={setOpen} title="Approve agency" description="Activate the tenant, assign a plan, and enable default modules.">
        <form action={submit} className="space-y-4">
          <input type="hidden" name="id" value={agencyId} />
          <Select name="planId">
            <option value="">Keep existing plan</option>
            {plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}
          </Select>
          <div className="grid gap-2 sm:grid-cols-2">
            {SUPER_ADMIN_MODULES.map((moduleKey) => (
              <label key={moduleKey} className="flex items-center gap-2 rounded-lg border p-2 text-sm">
                <input type="checkbox" name="modules" value={moduleKey} defaultChecked={DEFAULT_AGENCY_MODULES.includes(moduleKey)} />
                {moduleKey}
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>Cancel</Button>
            <Button disabled={pending}>{pending ? "Approving..." : "Approve agency"}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
