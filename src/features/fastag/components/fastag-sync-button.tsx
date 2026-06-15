"use client";

import { useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { checkFastagLowBalanceAction, deactivateFastagAccountAction, syncFastagAction } from "../fastag.actions";

export function FastagSyncButton({ accountId }: { accountId?: string }) {
  const [pending, startTransition] = useTransition();
  return <Button size="sm" variant="outline" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); if (accountId) fd.set("id", accountId); const result = await syncFastagAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); })}><RefreshCw className="h-4 w-4" /> Sync</Button>;
}

export function FastagLowBalanceButton() {
  const [pending, startTransition] = useTransition();
  return <Button variant="outline" disabled={pending} onClick={() => startTransition(async () => { const result = await checkFastagLowBalanceAction(); if (!result.success) toast.error(result.error); else toast.success(result.message); })}>Check low balance</Button>;
}

export function FastagDeactivateButton({ accountId }: { accountId: string }) {
  const [pending, startTransition] = useTransition();
  return <Button size="sm" variant="outline" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("id", accountId); const result = await deactivateFastagAccountAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); })}>Deactivate</Button>;
}
