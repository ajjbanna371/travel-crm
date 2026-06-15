import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { getCustomizationById, getCustomizationTimeline } from "@/features/customizations/customizations.service";
import { CustomizationDetailCard } from "@/features/customizations/components/customization-detail-card";
import { CustomizationPriceCard } from "@/features/customizations/components/customization-price-card";
import { CustomizationRequestCard } from "@/features/customizations/components/customization-request-card";
import { CustomizationReviewForm } from "@/features/customizations/components/customization-review-form";
import { CustomizationTimeline } from "@/features/customizations/components/customization-timeline";
import { CustomizationWhatsappButton } from "@/features/customizations/components/customization-whatsapp-button";

export default async function CustomizationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("booking.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [row, timeline] = await Promise.all([getCustomizationById(context, id), getCustomizationTimeline(context, id)]);
  if (!row) notFound();
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Customization" title={row.customer.name} description="Tenant-safe review workflow for customer-requested package changes." />
        <CustomizationWhatsappButton customizationId={row.customization.id} />
      </div>
      <CustomizationDetailCard row={row} />
      <div className="grid gap-4 xl:grid-cols-2">
        <CustomizationRequestCard details={(row.customization.requestDetails ?? {}) as Record<string, unknown>} />
        <CustomizationPriceCard booking={row.booking} priceChange={row.customization.priceChange} />
      </div>
      <CustomizationReviewForm customization={row.customization} />
      <CustomizationTimeline events={timeline} />
    </div>
  );
}
