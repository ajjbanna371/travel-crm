"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { deleteCustomerAction } from "../customers.actions";

export function CustomerDeleteDialog({ customerId }: { customerId: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}><Trash2 className="h-4 w-4" /> Delete</Button>
      <Modal open={open} onOpenChange={setOpen} title="Archive customer" description="This customer will be archived but booking history will remain.">
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="danger" disabled={pending} onClick={() => startTransition(async () => {
            const formData = new FormData();
            formData.set("id", customerId);
            const result = await deleteCustomerAction(formData);
            if (!result.success) {
              toast.error(result.error);
              return;
            }
            toast.success(result.message);
            setOpen(false);
          })}>Archive</Button>
        </div>
      </Modal>
    </>
  );
}
