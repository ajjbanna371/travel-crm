import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DRIVER_BADGE_TONES } from "../dashboard.constants";
import { DashboardEmptyState } from "./dashboard-empty-state";

export function DriverStatusWidget({ data }: { data: Array<{ name: string; value: number }> }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Driver Status</CardTitle></CardHeader><CardContent className="space-y-2 p-4 pt-0">{data.length ? data.map((row) => <div key={row.name} className="flex items-center justify-between rounded-lg border p-3 text-sm"><StatusBadge tone={DRIVER_BADGE_TONES[row.name] ?? "neutral"}>{row.name}</StatusBadge><span className="font-semibold">{row.value}</span></div>) : <DashboardEmptyState title="No drivers" description="Add drivers to start planning assignments." ctaLabel="Add driver" href="/agency/dashboard/drivers/new" />}</CardContent></Card>;
}
