"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { deleteQuotationAction } from "../quotations.actions";

export function QuotationDeleteDialog({ quotationId, redirectAfterDelete = false }: { quotationId: string; redirectAfterDelete?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function confirmDelete() {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("id", quotationId);
      const result = await deleteQuotationAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      setOpen(false);
      if (redirectAfterDelete) router.push("/agency/quotations");
      else router.refresh();
    });
  }

  return (
    <>
      <Button size="sm" variant="danger" disabled={pending} onClick={() => setOpen(true)}><Trash2 className="h-4 w-4" /> Delete</Button>
      <ConfirmDialog open={open} title="Delete quotation" description="This quotation will be removed from active quotation lists. Existing lead and booking records will stay unchanged." onOpenChange={setOpen} onConfirm={confirmDelete} />
    </>
  );
}
