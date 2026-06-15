import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LEAD_BADGE_TONES } from "../dashboard.constants";
import { DashboardEmptyState } from "./dashboard-empty-state";

type Lead = { id: string; name: string; destination: string | null; source: string; status: string; followUpDate: Date | null; assignedStaff: string | null };

export function RecentLeadsWidget({ leads }: { leads: Lead[] }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Recent Leads</CardTitle></CardHeader><CardContent className="p-4 pt-0">{leads.length ? <div className="divide-y rounded-lg border">{leads.map((lead) => <div key={lead.id} className="grid gap-2 p-3 text-sm hover:bg-muted/40 md:grid-cols-[1fr_auto]"><div><p className="font-medium">{lead.name}</p><p className="text-xs text-muted-foreground">{lead.destination || "No destination"} · {lead.source} · {lead.assignedStaff || "Unassigned"}</p><p className="text-xs text-muted-foreground">Follow-up: {lead.followUpDate?.toLocaleDateString("en-IN") || "-"}</p></div><StatusBadge tone={LEAD_BADGE_TONES[lead.status] ?? "neutral"}>{lead.status}</StatusBadge></div>)}</div> : <DashboardEmptyState title="No leads" description="Add leads or connect your landing page to capture inquiries." ctaLabel="Add lead" href="/agency/dashboard/leads/new" />}</CardContent></Card>;
}
