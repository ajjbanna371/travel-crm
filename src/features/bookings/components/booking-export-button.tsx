"use client";
import { Download } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { exportBookingsAction } from "../bookings.actions";
export function BookingExportButton({ params }: { params: Record<string, string | undefined> }) {
  const [pending, startTransition] = useTransition();
  return <Button variant="outline" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); Object.entries(params).forEach(([k, v]) => v && fd.set(k, v)); const result = await exportBookingsAction(fd); if (!result.success || !result.data?.csv) { toast.error(result.error); return; } const url = URL.createObjectURL(new Blob([result.data.csv], { type: "text/csv" })); const a = document.createElement("a"); a.href = url; a.download = "bookings.csv"; a.click(); URL.revokeObjectURL(url); toast.success(result.message); })}><Download className="h-4 w-4" /> {pending ? "Exporting..." : "Export"}</Button>;
}
