"use client";

import { Download } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { exportCustomersAction } from "../customers.actions";

export function CustomerExportButton({ params }: { params: Record<string, string | undefined> }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      disabled={pending}
      onClick={() => startTransition(async () => {
        const formData = new FormData();
        Object.entries(params).forEach(([key, value]) => value && formData.set(key, value));
        const result = await exportCustomersAction(formData);
        if (!result.success) {
          toast.error(result.error);
          return;
        }
        const url = URL.createObjectURL(new Blob([result.data?.csv ?? ""], { type: "text/csv" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "customers.csv";
        link.click();
        URL.revokeObjectURL(url);
        toast.success("Customers exported.");
      })}
    >
      <Download className="h-4 w-4" /> Export CSV
    </Button>
  );
}
