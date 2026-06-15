"use client";

import { FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createBookingQuotationAction } from "../bookings.actions";

export function BookingCreateQuotationButton({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function createQuotation() {
    const formData = new FormData();
    formData.set("bookingId", bookingId);
    startTransition(async () => {
      const result = await createBookingQuotationAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      if (!result.data?.id) {
        toast.error("Quotation created, but no quotation id was returned.");
        return;
      }
      toast.success(result.message);
      router.push(`/agency/quotations/${result.data.id}`);
    });
  }

  return <Button type="button" variant="outline" disabled={pending} onClick={createQuotation}><FileText className="h-4 w-4" /> {pending ? "Creating..." : "Full quotation"}</Button>;
}
