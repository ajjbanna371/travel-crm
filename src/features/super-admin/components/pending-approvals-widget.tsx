import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { getPendingAgencies } from "../super-admin.service";

type Agency = Awaited<ReturnType<typeof getPendingAgencies>>[number];

export function PendingApprovalsWidget({ agencies }: { agencies: Agency[] }) {
  return (
    <Card className="rounded-lg">
      <CardHeader className="flex-row items-center justify-between p-4">
        <CardTitle className="text-base">Pending Approvals</CardTitle>
        <Link href="/super-admin/agencies/pending" className="text-sm font-medium text-primary">View all</Link>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-0">
        {agencies.length ? agencies.map((agency) => (
          <Link key={agency.id} href={`/super-admin/agencies/${agency.id}`} className="block rounded-lg border p-3 text-sm hover:bg-muted/40">
            <p className="font-medium">{agency.name}</p>
            <p className="text-xs text-muted-foreground">{agency.ownerName} · {agency.ownerEmail}</p>
          </Link>
        )) : <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No pending approvals.</div>}
      </CardContent>
    </Card>
  );
}
