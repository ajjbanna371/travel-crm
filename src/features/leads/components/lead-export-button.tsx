"use client";
import { Download } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { exportLeadsAction } from "../leads.actions";
export function LeadExportButton({ params }: { params: Record<string, string | undefined> }) {
  const [pending, startTransition] = useTransition();
  return <Button variant="outline" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); Object.entries(params).forEach(([k, v]) => v && fd.set(k, v)); const r = await exportLeadsAction(fd); if (!r.success) { toast.error(r.error); return; } const url = URL.createObjectURL(new Blob([r.data?.csv ?? ""], { type: "text/csv" })); const a = document.createElement("a"); a.href = url; a.download = "leads.csv"; a.click(); URL.revokeObjectURL(url); toast.success("Leads exported."); })}><Download className="h-4 w-4" /> Export CSV</Button>;
}
