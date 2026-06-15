import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { ItineraryBuilderShell } from "@/features/itinerary/components/itinerary-builder-shell";
import { getItinerarySummary, getPackageItinerary, getVehicleCategoryOptions } from "@/features/itinerary/itinerary.service";

export default async function PackageBuilderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("itinerary.view");
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [itinerary, summary, vehicles] = await Promise.all([getPackageItinerary(context, id), getItinerarySummary(context, id), getVehicleCategoryOptions(context)]);
  if (!itinerary.package) notFound();
  return <div className="space-y-6"><PageHeader eyebrow="Package Builder" title={itinerary.package.title} description="Build day-wise hotels, activities, transport, routes, images, food, and notes." /><ItineraryBuilderShell itinerary={itinerary} summary={summary} vehicles={vehicles} activeDayId={query.day} /></div>;
}
