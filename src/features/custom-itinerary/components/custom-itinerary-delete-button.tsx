"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { deleteCustomItineraryAction } from "../custom-itinerary.actions";

export function CustomItineraryDeleteButton({ id }: { id: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Delete custom itinerary"><Trash2 className="h-4 w-4" /></Button>
      <ConfirmDialog
        open={open}
        title="Delete Custom Itinerary"
        description="This removes the custom itinerary from the agency workspace."
        onOpenChange={setOpen}
        onConfirm={() => startTransition(async () => {
          const fd = new FormData();
          fd.set("id", id);
          const result = await deleteCustomItineraryAction(fd);
          if (!result.success) toast.error(result.error);
          else {
            toast.success(result.message);
            router.refresh();
          }
          setOpen(false);
        })}
      />
      {pending ? <span className="sr-only">Deleting</span> : null}
    </>
  );
}
