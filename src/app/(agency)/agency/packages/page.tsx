import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { PackageExportButton } from "@/features/packages/components/package-export-button";
import { PackageFilters } from "@/features/packages/components/package-filters";
import { PackageTable } from "@/features/packages/components/package-table";
import { packageFiltersSchema } from "@/features/packages/packages.schema";
import { getPackageStats, listPackages } from "@/features/packages/packages.service";

export default async function PackagesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("package.view");
  const params = await searchParams;
  const filters = packageFiltersSchema.parse(params);
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [result, stats] = await Promise.all([listPackages(context, filters), getPackageStats(context)]);
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Travel" title="Packages" description="Create and manage public-facing travel packages for your agency." />
        <div className="flex gap-2"><PackageExportButton params={params} /><Link href="/agency/packages/create"><Button><Plus className="h-4 w-4" /> New package</Button></Link></div>
      </div>
      <div className="grid gap-3 md:grid-cols-3"><Metric label="Total packages" value={stats.total} /><Metric label="Published" value={stats.published} /><Metric label="Drafts" value={stats.draft} /></div>
      <PackageFilters params={params} />
      {result.rows.length ? <PackageTable packages={result.rows} /> : <Card className="rounded-xl"><CardContent className="grid min-h-52 place-items-center p-6 text-center"><div><p className="font-medium">Create your first travel package to start selling tours.</p><Link href="/agency/packages/create"><Button className="mt-4"><Plus className="h-4 w-4" /> Create package</Button></Link></div></CardContent></Card>}
      <p className="text-sm text-muted-foreground">Showing page {result.page} · {result.total} total packages · bulk selection and CSV export foundation are available.</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <Card className="rounded-xl"><CardContent className="p-4"><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></CardContent></Card>;
}
