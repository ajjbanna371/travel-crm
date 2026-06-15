import Link from "next/link";
import { Kanban, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { LeadExportButton } from "@/features/leads/components/lead-export-button";
import { LeadFilters } from "@/features/leads/components/lead-filters";
import { LeadTable } from "@/features/leads/components/lead-table";
import { leadFiltersSchema } from "@/features/leads/leads.schema";
import { getLeadStats, getPackageOptions, getStaffOptions, listLeads } from "@/features/leads/leads.service";

export default async function WebsiteLeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("lead.view");
  const params = await searchParams;
  const filters = leadFiltersSchema.parse(params);
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const websiteParams = { ...params, source: "WEBSITE" };
  const [result, stats, staff, packages] = await Promise.all([
    listLeads(context, { ...filters, status: filters.status || undefined, source: undefined, assignedTo: filters.assignedTo || undefined, websiteOnly: true }),
    getLeadStats(context),
    getStaffOptions(context),
    getPackageOptions(context)
  ]);
  return <div className="space-y-6"><div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><PageHeader eyebrow="CRM" title="Website Leads" description="Website inquiries with page context, requested benefits, follow-up, and booking conversion." /><div className="flex gap-2"><LeadExportButton params={websiteParams} /><Link href="/agency/leads/kanban"><Button variant="outline"><Kanban className="h-4 w-4" /> Kanban</Button></Link><Link href="/agency/leads/create?source=WEBSITE"><Button><Plus className="h-4 w-4" /> New website lead</Button></Link></div></div><div className="grid gap-3 md:grid-cols-4"><Metric label="Website leads" value={result.total} /><Metric label="All leads" value={stats.total} /><Metric label="Won" value={stats.converted} /><Metric label="Overdue follow-ups" value={stats.overdue} /></div><LeadFilters params={websiteParams} staff={staff} />{result.rows.length ? <LeadTable leads={result.rows} staff={staff} packages={packages} /> : <Card className="rounded-2xl"><CardContent className="grid min-h-52 place-items-center p-6 text-center"><div><p className="font-medium">No website leads yet.</p><Link href="/agency/leads/create?source=WEBSITE"><Button className="mt-4"><Plus className="h-4 w-4" /> Add website lead</Button></Link></div></CardContent></Card>}<p className="text-sm text-muted-foreground">Showing website leads only · {result.total} total website inquiries.</p></div>;
}

function Metric({ label, value }: { label: string; value: string | number }) { return <Card className="rounded-2xl"><CardContent className="p-4"><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></CardContent></Card>; }
