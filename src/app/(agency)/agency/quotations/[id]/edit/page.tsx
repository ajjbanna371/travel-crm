import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { QuotationForm } from "@/features/quotations/components/quotation-form";
import { getQuotationById, getQuotationFormOptions } from "@/features/quotations/quotations.service";

export default async function EditQuotationPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("quotation.update");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [row, options] = await Promise.all([getQuotationById(context, id), getQuotationFormOptions(context)]);
  if (!row) notFound();
  return <div className="space-y-6"><PageHeader eyebrow="Quotations" title="Edit Quotation" description="Update estimate values while preserving quotation snapshot history." /><QuotationForm quotation={row.quotation} leads={options.leads} packages={options.packages} /></div>;
}
