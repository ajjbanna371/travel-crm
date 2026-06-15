import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { QuotationForm } from "@/features/quotations/components/quotation-form";
import { getQuotationFormOptions } from "@/features/quotations/quotations.service";

export default async function CreateQuotationPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("quotation.create");
  const params = await searchParams;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const options = await getQuotationFormOptions(context);
  return <div className="space-y-6"><PageHeader eyebrow="Quotations" title="Create Quotation" description="Build a lead quotation with stored customer, trip, and package snapshots." /><QuotationForm leads={options.leads} packages={options.packages} defaultLeadId={params.leadId} /></div>;
}
