"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { deletePackageAction } from "../packages.actions";

export function PackageDeleteDialog({ packageId }: { packageId: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <>
      <Button size="sm" variant="danger" disabled={pending} onClick={() => setOpen(true)}><Trash2 className="h-4 w-4" /> Delete</Button>
      <ConfirmDialog open={open} title="Delete package" description="This soft deletes the package inside your agency workspace." onOpenChange={setOpen} onConfirm={() => startTransition(async () => {
        const formData = new FormData();
        formData.set("id", packageId);
        const result = await deletePackageAction(formData);
        if (!result.success) toast.error(result.error); else toast.success(result.message);
        setOpen(false);
      })} />
    </>
  );
}
