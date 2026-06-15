import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { gpsFiltersSchema } from "@/features/gps/gps.schema";
import { getGpsDashboard, getGpsVehicleOptions, listGpsMappings, listGpsProviders } from "@/features/gps/gps.service";
import { GpsFilters } from "@/features/gps/components/gps-filters";
import { GpsAlertCheckButton, GpsSyncButton } from "@/features/gps/components/gps-sync-button";
import { GpsMappingForm } from "@/features/gps/components/gps-mapping-form";
import { GpsMappingTable } from "@/features/gps/components/gps-mapping-table";
import { GpsProviderForm } from "@/features/gps/components/gps-provider-form";
import { GpsProviderTable } from "@/features/gps/components/gps-provider-table";

export default async function GpsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("gps.view");
  const params = await searchParams;
  const filters = gpsFiltersSchema.parse(params);
  const permissionKeys = await getUserPermissionKeys(tenant.userId);
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: permissionKeys };
  const canManage = tenant.userRole === "AGENCY_ADMIN" || permissionKeys.includes("gps.manage");
  const canSync = tenant.userRole === "AGENCY_ADMIN" || permissionKeys.includes("gps.sync");
  const [summary, providers, mappings, vehicles] = await Promise.all([getGpsDashboard(context), listGpsProviders(context, filters), listGpsMappings(context, filters), getGpsVehicleOptions(context)]);
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Fleet" title="GPS Tracking" description="Manage GPS providers, device mappings, sync status, and stale location alerts." />
        {canSync ? <div className="flex flex-wrap gap-2"><GpsSyncButton /><GpsAlertCheckButton /></div> : null}
      </div>
      <div className="grid gap-3 md:grid-cols-4"><Metric label="Providers" value={summary.providers} /><Metric label="Active providers" value={summary.activeProviders} /><Metric label="Vehicle mappings" value={summary.mappings} /><Metric label="Stale devices" value={summary.stale} /></div>
      <GpsFilters params={params} />
      {canManage ? <div className="grid gap-4 xl:grid-cols-2"><GpsProviderForm /><GpsMappingForm vehicles={vehicles} providers={providers} /></div> : null}
      {providers.length ? <GpsProviderTable providers={providers} canManage={canManage} /> : <Card className="rounded-xl"><CardContent className="grid min-h-32 place-items-center p-6 text-center text-muted-foreground">No GPS providers configured yet.</CardContent></Card>}
      {mappings.length ? <GpsMappingTable mappings={mappings} canManage={canManage} canSync={canSync} /> : <Card className="rounded-xl"><CardContent className="grid min-h-40 place-items-center p-6 text-center text-muted-foreground">No GPS vehicle mappings found. Add a provider and map a device to a vehicle.</CardContent></Card>}
    </div>
  );
}

function Metric({ label, value }: { label: string | number; value: string | number }) {
  return <Card className="rounded-xl"><CardContent className="p-4"><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></CardContent></Card>;
}
