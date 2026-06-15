import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AgencyStatusBadge } from "./agency-status-badge";
import type { getRecentAgencies } from "../super-admin.service";

type Agency = Awaited<ReturnType<typeof getRecentAgencies>>[number];

export function RecentAgenciesWidget({ agencies }: { agencies: Agency[] }) {
  return (
    <Card className="rounded-lg">
      <CardHeader className="p-4"><CardTitle className="text-base">Recent Agencies</CardTitle></CardHeader>
      <CardContent className="space-y-3 p-4 pt-0">
        {agencies.length ? agencies.map((agency) => (
          <Link key={agency.id} href={`/super-admin/agencies/${agency.id}`} className="flex items-center justify-between rounded-lg border p-3 text-sm hover:bg-muted/40">
            <div>
              <p className="font-medium">{agency.name}</p>
              <p className="text-xs text-muted-foreground">{agency.city || "No city"} · {agency.ownerEmail}</p>
            </div>
            <AgencyStatusBadge status={agency.status} />
          </Link>
        )) : <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No agencies created yet.</div>}
      </CardContent>
    </Card>
  );
}
