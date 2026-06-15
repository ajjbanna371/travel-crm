"use client";
import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { deleteBookingAction } from "../bookings.actions";
export function BookingDeleteDialog({ bookingId, compact = false }: { bookingId: string; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  return <>
    <Button size={compact ? "icon" : "sm"} variant="danger" className={compact ? "h-8 w-8" : undefined} title="Archive booking" aria-label="Archive booking" disabled={pending} onClick={() => setOpen(true)}>
      <Trash2 className="h-4 w-4" />
      {compact ? null : "Archive"}
    </Button>
    <Modal open={open} onOpenChange={setOpen} title="Archive booking" description="This booking will be archived from the active booking list.">
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
        <Button variant="danger" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("id", bookingId); const result = await deleteBookingAction(fd); if (!result.success) toast.error(result.error); else { toast.success(result.message); setOpen(false); } })}>Archive</Button>
      </div>
    </Modal>
  </>;
}
