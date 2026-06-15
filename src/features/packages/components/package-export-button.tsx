"use client";

import { Download } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { exportPackagesAction } from "../packages.actions";

export function PackageExportButton({ params }: { params: Record<string, string | undefined> }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button variant="outline" disabled={pending} onClick={() => startTransition(async () => {
      const formData = new FormData();
      Object.entries(params).forEach(([key, value]) => value && formData.set(key, value));
      const result = await exportPackagesAction(formData);
      if (!result.success || !result.data?.csv) {
        toast.error(result.error);
        return;
      }
      const blob = new Blob([result.data.csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "packages.csv";
      link.click();
      URL.revokeObjectURL(url);
      toast.success(result.message);
    })}>
      <Download className="h-4 w-4" /> {pending ? "Exporting..." : "Export"}
    </Button>
  );
}
