"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { assignAgencyPlanAction } from "../super-admin.actions";
import { SUBSCRIPTION_STATUSES } from "../super-admin.constants";

const formAction = assignAgencyPlanAction as unknown as (formData: FormData) => Promise<void>;

export function AgencyPlanDialog({ agencyId, plans }: { agencyId: string; plans: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}><CreditCard className="h-4 w-4" /> Assign plan</Button>
      <Modal open={open} onOpenChange={setOpen} title="Assign subscription plan" description="Creates a fresh subscription and cancels the previous active one.">
        <form action={formAction} className="grid gap-4">
          <input type="hidden" name="agencyId" value={agencyId} />
          <div><Label>Plan</Label><Select name="planId" className="mt-2">{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</Select></div>
          <div><Label>Status</Label><Select name="status" className="mt-2" defaultValue="ACTIVE">{SUBSCRIPTION_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</Select></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Trial ends</Label><Input name="trialEndsAt" type="date" className="mt-2" /></div>
            <div><Label>Expires at</Label><Input name="expiresAt" type="date" className="mt-2" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button>Assign plan</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
