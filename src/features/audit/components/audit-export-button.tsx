"use client";

import { Download } from "lucide-react";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

export function AuditExportButton({ href, label = "Export" }: { href: string; label?: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button variant="outline" disabled={pending} onClick={() => startTransition(() => window.location.assign(href))}>
      <Download className="mr-2 h-4 w-4" />
      {pending ? "Preparing..." : label}
    </Button>
  );
}
