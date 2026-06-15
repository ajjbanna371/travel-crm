"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { approveExpenseAction, rejectExpenseAction } from "../expenses.actions";

export function ExpenseActions({ expenseId, disabled }: { expenseId: string; disabled: boolean }) {
  const [reason, setReason] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(action: "approve" | "reject") {
    const formData = new FormData();
    formData.set("expenseId", expenseId);
    if (action === "reject") formData.set("reason", reason);
    startTransition(async () => {
      const result = action === "approve" ? await approveExpenseAction(formData) : await rejectExpenseAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      if (action === "reject") setReason("");
    });
  }

  return (
    <div className="grid gap-2">
      <Input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Rejection reason" disabled={disabled || pending} />
      <div className="grid grid-cols-2 gap-2">
        <Button size="sm" disabled={disabled || pending} onClick={() => submit("approve")}>
          <CheckCircle2 className="h-4 w-4" />
          Approve
        </Button>
        <Button size="sm" variant="danger" disabled={disabled || pending} onClick={() => submit("reject")}>
          <XCircle className="h-4 w-4" />
          Reject
        </Button>
      </div>
    </div>
  );
}
