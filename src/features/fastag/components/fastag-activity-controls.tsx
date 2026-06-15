"use client";

import Link from "next/link";
import { Download, RefreshCw, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { clearFastagTransactionsAction, exportFastagReceiptAction, syncFastagAction } from "../fastag.actions";

type AccountOption = {
  id: string;
  fastagId: string;
  provider: string;
  vehicleNumber: string | null;
  currentBalance: string;
};

export function FastagActivityControls({ accounts, params }: { accounts: AccountOption[]; params: Record<string, string | undefined> }) {
  const [pending, startTransition] = useTransition();
  const selectedAccount = params.accountId ?? "";
  const from = params.from ?? "";
  const to = params.to ?? "";

  function downloadReceipt() {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("accountId", selectedAccount);
      formData.set("from", from);
      formData.set("to", to);
      const result = await exportFastagReceiptAction(formData);
      if (!result.success || !result.data) {
        toast.error(result.error ?? "Could not download FASTag receipt.");
        return;
      }

      const url = URL.createObjectURL(new Blob([result.data.csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = result.data.filename;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(result.message ?? "FASTag receipt downloaded.");
    });
  }

  function syncActivity() {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("accountId", selectedAccount);
      formData.set("from", from);
      formData.set("to", to);
      const result = await syncFastagAction(formData);
      if (!result.success) {
        toast.error(result.error ?? "Could not sync FASTag API.");
        return;
      }
      toast.success(result.message ?? "FASTag sync queued.");
    });
  }

  function clearHistory() {
    const scope = selectedAccount || from || to ? "matching the selected filters" : "for all FASTag accounts";
    if (!window.confirm(`Clear FASTag transaction history ${scope}? This cannot be undone.`)) return;
    startTransition(async () => {
      const formData = new FormData();
      formData.set("accountId", selectedAccount);
      formData.set("from", from);
      formData.set("to", to);
      const result = await clearFastagTransactionsAction(formData);
      if (!result.success) {
        toast.error(result.error ?? "Could not clear FASTag history.");
        return;
      }
      toast.success(result.message ?? "FASTag history cleared.");
    });
  }

  return (
    <Card className="rounded-xl">
      <CardHeader className="p-4">
        <CardTitle className="text-base">FASTag Activity & Billing</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <form className="grid gap-3 lg:grid-cols-[minmax(220px,1.5fr)_1fr_1fr_auto_auto_auto_auto]">
          <div>
            <Label>FASTag account</Label>
            <Select name="accountId" defaultValue={selectedAccount} className="mt-2">
              <option value="">All accounts</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.provider} · {account.fastagId} · {account.vehicleNumber} · ₹{Number(account.currentBalance).toLocaleString("en-IN")}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>From date</Label>
            <Input name="from" type="date" defaultValue={from} className="mt-2" />
          </div>
          <div>
            <Label>To date</Label>
            <Input name="to" type="date" defaultValue={to} className="mt-2" />
          </div>
          <div className="flex items-end">
            <Button className="w-full">View activity</Button>
          </div>
          <div className="flex items-end">
            <Button type="button" variant="outline" className="w-full" disabled={pending || !selectedAccount || !from || !to} onClick={syncActivity}>
              <RefreshCw className="h-4 w-4" /> Sync API
            </Button>
          </div>
          <div className="flex items-end">
            <Button type="button" variant="outline" className="w-full" disabled={pending || !selectedAccount || !from || !to} onClick={downloadReceipt}>
              <Download className="h-4 w-4" /> Bill CSV
            </Button>
          </div>
          <div className="flex items-end">
            <Button type="button" variant="danger" className="w-full" disabled={pending} onClick={clearHistory}>
              <Trash2 className="h-4 w-4" /> Clear history
            </Button>
          </div>
          <div className="lg:col-span-7">
            <Link href="/agency/fastag">
              <Button type="button" variant="outline" size="sm">Clear activity filter</Button>
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
