import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { CustomItineraryEditForm } from "@/features/custom-itinerary/components/custom-itinerary-edit-form";

export default async function CustomItineraryEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireTenant();
  await requirePermission("itinerary.update");
  const { id } = await params;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Edit Custom Itinerary" title="Update itinerary" description="Update the same itinerary sections used while creating a custom itinerary." />
      <CustomItineraryEditForm itineraryId={id} />
    </div>
  );
}
