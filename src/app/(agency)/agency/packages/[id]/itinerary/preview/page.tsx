import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { ItineraryPreview } from "@/features/itinerary/components/itinerary-preview";
import { getItinerarySummary, getPackageItinerary } from "@/features/itinerary/itinerary.service";

export default async function PackageItineraryPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("itinerary.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [itinerary, summary] = await Promise.all([getPackageItinerary(context, id), getItinerarySummary(context, id)]);
  if (!itinerary.package) notFound();
  return <div className="space-y-6"><div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><PageHeader eyebrow="Itinerary Preview" title={itinerary.package.title} description="Admin-side public-style itinerary preview. Internal admin notes are hidden." /><Link href={`/agency/packages/${id}/itinerary`}><Button variant="outline"><Edit className="h-4 w-4" /> Edit itinerary</Button></Link></div><ItineraryPreview itinerary={itinerary} summary={summary} /></div>;
}
