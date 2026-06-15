"use client";

import { Archive, EyeOff, Send } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { archivePackageAction, publishPackageAction, unpublishPackageAction } from "../packages.actions";
import type { PackageStatus } from "../packages.types";

export function PackagePublishDialog({ packageId, status }: { packageId: string; status: PackageStatus }) {
  const [pending, startTransition] = useTransition();
  function run(action: (formData: FormData) => Promise<{ success: boolean; message?: string; error?: string }>) {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("id", packageId);
      const result = await action(formData);
      if (!result.success) toast.error(result.error); else toast.success(result.message);
    });
  }
  return (
    <div className="flex flex-wrap gap-2">
      {status === "PUBLISHED" ? <Button size="sm" variant="outline" disabled={pending} onClick={() => run(unpublishPackageAction)}><EyeOff className="h-4 w-4" /> Unpublish</Button> : null}
      {status !== "PUBLISHED" && status !== "ARCHIVED" ? <Button size="sm" variant="outline" disabled={pending} onClick={() => run(publishPackageAction)}><Send className="h-4 w-4" /> Publish</Button> : null}
      {status !== "ARCHIVED" ? <Button size="sm" variant="outline" disabled={pending} onClick={() => run(archivePackageAction)}><Archive className="h-4 w-4" /> Archive</Button> : null}
    </div>
  );
}
