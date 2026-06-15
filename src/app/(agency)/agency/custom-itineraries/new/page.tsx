import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { CustomItineraryCreateForm } from "@/features/custom-itinerary/components/custom-itinerary-create-form";

export default async function NewCustomItineraryPage() {
  await requireTenant();
  await requirePermission("itinerary.create");

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Custom Itinerary" title="New Custom Itinerary" description="Create the itinerary page details, then continue into the full builder." />
      <CustomItineraryCreateForm />
    </div>
  );
}
