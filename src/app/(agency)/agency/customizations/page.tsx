import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { requireAnyPermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { customizationFiltersSchema } from "@/features/customizations/customizations.schema";
import { listCustomizations } from "@/features/customizations/customizations.service";
import { CustomizationFilters } from "@/features/customizations/components/customization-filters";
import { CustomizationTable } from "@/features/customizations/components/customization-table";

export default async function CustomizationsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requireAnyPermission(["booking.view", "booking.update"]);
  const params = await searchParams;
  const filters = customizationFiltersSchema.parse(params);
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const result = await listCustomizations(context, filters);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Travel" title="Customizations" description="Review package customization requests, approve changes, adjust pricing, and queue WhatsApp updates." />
      <CustomizationFilters params={params} />
      {result.rows.length ? <CustomizationTable rows={result.rows} /> : <Card className="rounded-xl"><CardContent className="grid min-h-52 place-items-center p-6 text-center text-muted-foreground">No customization requests found.</CardContent></Card>}
      <p className="text-sm text-muted-foreground">Showing page {result.page} · {result.total} total customization requests · export foundation is available through server action.</p>
    </div>
  );
}
