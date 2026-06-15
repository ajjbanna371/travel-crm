"use client";

import { Copy, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deletePackageDayAction, duplicatePackageDayAction } from "../itinerary.actions";

export function ItineraryDayActions({ packageId, dayId }: { packageId: string; dayId: string }) {
  const [pending, startTransition] = useTransition();
  function run(action: typeof duplicatePackageDayAction | typeof deletePackageDayAction) {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("packageId", packageId);
      formData.set("dayId", dayId);
      const result = await action(formData);
      if (!result.success) toast.error(result.error); else toast.success(result.message);
    });
  }
  return <div className="flex gap-2"><Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => run(duplicatePackageDayAction)}><Copy className="h-4 w-4" /> Duplicate</Button><Button type="button" size="sm" variant="danger" disabled={pending} onClick={() => run(deletePackageDayAction)}><Trash2 className="h-4 w-4" /> Delete</Button></div>;
}
