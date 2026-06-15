import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { requireSuperAdmin } from "@/lib/current-user";
import { AgencyTable } from "@/features/super-admin/components/agency-table";
import { listAgencies } from "@/features/super-admin/super-admin.service";
import type { AgencyStatus } from "@/features/super-admin/super-admin.types";

export default async function AgenciesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireSuperAdmin();
  const params = await searchParams;
  const agencies = await listAgencies({ search: params.search, status: params.status as AgencyStatus | undefined, city: params.city, state: params.state, planId: params.planId });
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Agencies" title="Agency Management" description="Search, filter, approve, suspend, and manage SaaS tenants." />
        <div className="flex flex-wrap gap-2">
          <Link href="/super-admin/agencies/new?template=demo"><Button variant="outline"><Plus className="h-4 w-4" /> Demo agency</Button></Link>
          <Link href="/super-admin/agencies/new"><Button><Plus className="h-4 w-4" /> New agency</Button></Link>
        </div>
      </div>
      <AgencyTable agencies={agencies} />
      <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">CSV export placeholder: filters and selected rows will be exported in the billing/reporting phase.</div>
    </div>
  );
}
