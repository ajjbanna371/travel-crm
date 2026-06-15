"use client";

import { useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { checkGpsAlertsAction, deactivateGpsProviderAction, deleteGpsMappingAction, syncGpsAction } from "../gps.actions";

export function GpsSyncButton({ mappingId }: { mappingId?: string }) {
  const [pending, startTransition] = useTransition();
  return <Button size="sm" variant="outline" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); if (mappingId) fd.set("id", mappingId); const result = await syncGpsAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); })}><RefreshCw className="h-4 w-4" /> Sync</Button>;
}

export function GpsAlertCheckButton() {
  const [pending, startTransition] = useTransition();
  return <Button variant="outline" disabled={pending} onClick={() => startTransition(async () => { const result = await checkGpsAlertsAction(); if (!result.success) toast.error(result.error); else toast.success(result.message); })}>Check stale GPS</Button>;
}

export function GpsProviderDeactivateButton({ providerId }: { providerId: string }) {
  const [pending, startTransition] = useTransition();
  return <Button size="sm" variant="outline" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("id", providerId); const result = await deactivateGpsProviderAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); })}>Deactivate</Button>;
}

export function GpsMappingDeleteButton({ mappingId }: { mappingId: string }) {
  const [pending, startTransition] = useTransition();
  return <Button size="sm" variant="outline" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("id", mappingId); const result = await deleteGpsMappingAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); })}>Delete</Button>;
}
