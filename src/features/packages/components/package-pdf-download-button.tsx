"use client";

import { Download } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { exportPackagePdfAction } from "../packages.actions";

export function PackagePdfDownloadButton({ packageId, size = "md" }: { packageId: string; size?: "sm" | "md" }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      size={size}
      variant="outline"
      disabled={pending}
      onClick={() => startTransition(async () => {
        const formData = new FormData();
        formData.set("id", packageId);
        const result = await exportPackagePdfAction(formData);
        if (!result.success || !result.data) {
          toast.error(result.error ?? "Could not download package PDF.");
          return;
        }
        const bytes = Uint8Array.from(atob(result.data.base64), (char) => char.charCodeAt(0));
        const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = result.data.filename;
        link.click();
        URL.revokeObjectURL(url);
        toast.success(result.message ?? "Package PDF downloaded.");
      })}
    >
      <Download className="h-4 w-4" /> {pending ? "Downloading..." : "PDF"}
    </Button>
  );
}
