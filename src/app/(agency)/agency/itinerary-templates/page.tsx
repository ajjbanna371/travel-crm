import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { ItineraryTemplateTable } from "@/features/itinerary/components/itinerary-template-table";
import { getItineraryPackageOptions, listItineraryTemplates } from "@/features/itinerary/itinerary.service";

export default async function ItineraryTemplatesPage() {
  const tenant = await requireTenant();
  await requirePermission("itinerary.template");
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [templates, packages] = await Promise.all([listItineraryTemplates(context), getItineraryPackageOptions(context)]);
  const rows = templates.map((template) => ({ id: template.id, name: template.name, description: template.description, sourcePackageTitle: template.sourcePackageTitle, daysCount: Array.isArray((template.data as { days?: unknown[] }).days) ? (template.data as { days: unknown[] }).days.length : 0, createdAt: template.createdAt }));
  return <div className="space-y-6"><PageHeader eyebrow="Travel" title="Itinerary Templates" description="Reusable day-wise itinerary templates for future packages." />{rows.length ? <ItineraryTemplateTable templates={rows} packages={packages} /> : <Card className="rounded-xl"><CardContent className="grid min-h-52 place-items-center p-6 text-center text-muted-foreground">Save an itinerary as a template to reuse it in future packages.</CardContent></Card>}</div>;
}
