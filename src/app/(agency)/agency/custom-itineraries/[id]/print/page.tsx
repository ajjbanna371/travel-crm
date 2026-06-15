import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { CustomItineraryPrintControls } from "@/features/custom-itinerary/components/custom-itinerary-print-controls";
import { CustomItineraryPrintView } from "@/features/custom-itinerary/components/custom-itinerary-print-view";
import { getCustomItinerary } from "@/features/custom-itinerary/custom-itinerary.service";

export default async function CustomItineraryPrintPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("itinerary.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId };
  const itinerary = await getCustomItinerary(context, id);
  if (!itinerary) notFound();

  return (
    <div className="custom-itinerary-print-page">
      <CustomItineraryPrintControls />
      <CustomItineraryPrintView itinerary={itinerary} />
    </div>
  );
}
