"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { respondToAssignmentAction } from "./driver-panel.actions";

export function DriverAssignmentActions({ bookingId, disabled }: { bookingId: string; disabled: boolean }) {
  const [notes, setNotes] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(response: "ACCEPTED" | "REJECTED", formData: FormData) {
    formData.set("bookingId", bookingId);
    formData.set("response", response);
    formData.set("notes", notes);
    startTransition(async () => {
      const result = await respondToAssignmentAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
    });
  }

  return (
    <div className="grid gap-2">
      <Textarea name="notes" placeholder="Optional note for admin" className="min-h-20" value={notes} onChange={(event) => setNotes(event.target.value)} disabled={disabled || pending} />
      <div className="grid grid-cols-2 gap-2">
        <form action={(formData) => submit("ACCEPTED", formData)}>
          <Button className="w-full" disabled={disabled || pending}>
            <CheckCircle2 className="h-4 w-4" />
            Accept
          </Button>
        </form>
        <form action={(formData) => submit("REJECTED", formData)}>
          <Button className="w-full" variant="danger" disabled={disabled || pending}>
            <XCircle className="h-4 w-4" />
            Reject
          </Button>
        </form>
      </div>
    </div>
  );
}
