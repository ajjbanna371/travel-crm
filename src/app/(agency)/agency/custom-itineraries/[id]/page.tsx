import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { CustomItineraryView } from "@/features/custom-itinerary/components/custom-itinerary-view";
import { getCustomItinerary, listSimilarCustomItineraries } from "@/features/custom-itinerary/custom-itinerary.service";

export default async function CustomItineraryViewPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("itinerary.view");
  const { id } = await params;
  const itinerary = await getCustomItinerary({ agencyId: tenant.agencyId, userId: tenant.userId }, id);
  if (!itinerary) notFound();
  const similarItineraries = await listSimilarCustomItineraries({ agencyId: tenant.agencyId, userId: tenant.userId }, itinerary);

  return (
    <CustomItineraryView itinerary={itinerary} similarItineraries={similarItineraries} />
  );
}
