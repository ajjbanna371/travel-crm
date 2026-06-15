import { AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type PendingApprovals = { pendingCustomizations: number; pendingDriverExpenses: number; pendingPayments: number; expiringVehicleDocuments: number; expiringDriverLicenses: number };

export function PendingApprovalsWidget({ approvals }: { approvals: PendingApprovals }) {
  const rows = [
    ["Pending customizations", approvals.pendingCustomizations],
    ["Pending driver expenses", approvals.pendingDriverExpenses],
    ["Pending/partial payments", approvals.pendingPayments],
    ["Vehicle documents expiring", approvals.expiringVehicleDocuments],
    ["Driver licenses expiring", approvals.expiringDriverLicenses]
  ];
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Pending Approvals</CardTitle></CardHeader><CardContent className="space-y-2 p-4 pt-0">{rows.map(([label, value]) => <div key={label} className="flex items-center justify-between rounded-lg border p-3 text-sm"><span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 text-amber-500" />{label}</span><span className="font-semibold">{value}</span></div>)}</CardContent></Card>;
}
