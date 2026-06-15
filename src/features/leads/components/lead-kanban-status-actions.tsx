"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LEAD_STATUSES } from "../leads.constants";
import { updateLeadStatusAction } from "../leads.actions";
import type { LeadStatus } from "../leads.types";

export function LeadKanbanStatusActions({ leadId, status }: { leadId: string; status: LeadStatus }) {
  const [pending, startTransition] = useTransition();
  const index = LEAD_STATUSES.indexOf(status);
  const previous = index > 0 ? LEAD_STATUSES[index - 1] : null;
  const next = index < LEAD_STATUSES.length - 1 ? LEAD_STATUSES[index + 1] : null;

  function move(nextStatus: LeadStatus) {
    const formData = new FormData();
    formData.set("leadId", leadId);
    formData.set("status", nextStatus);
    startTransition(async () => {
      const result = await updateLeadStatusAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
    });
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <Button size="sm" variant="outline" disabled={!previous || pending} onClick={() => previous && move(previous)} aria-label="Move lead backward">
        <ArrowLeft className="h-4 w-4" />
      </Button>
      <Button size="sm" variant="outline" disabled={!next || pending} onClick={() => next && move(next)} aria-label="Move lead forward">
        <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
