"use client";

import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DocumentUpload({ action, label = "Upload document" }: { action: (fd: FormData) => Promise<{ success: boolean; message?: string }>; label?: string }) {
  return (
    <form action={async (fd) => void (await action(fd))} className="space-y-3">
      <Input name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" />
      <Button type="submit" className="w-full">
        <FileText className="h-4 w-4" />
        {label}
      </Button>
    </form>
  );
}
