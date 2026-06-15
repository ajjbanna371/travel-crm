import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { ProformaInvoiceForm } from "@/features/proforma-invoices/components/proforma-invoice-form";
import { getProformaDefaults, listProformaCustomerOptions, listProformaLeadOptions } from "@/features/proforma-invoices/proforma-invoices.service";

export default async function NewProformaInvoicePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("proforma.create");
  const params = await searchParams;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [customers, leads, defaults] = await Promise.all([listProformaCustomerOptions(context), listProformaLeadOptions(context), getProformaDefaults(context, params.customerId, params.leadId)]);
  const leadOptions = leads.map((lead) => ({ ...lead, travelDate: lead.travelDate ? lead.travelDate.toISOString().slice(0, 10) : null, tripEndDate: lead.tripEndDate ? lead.tripEndDate.toISOString().slice(0, 10) : null }));
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Proforma Invoice" title="Generate Proforma" description="Select a customer, enter trip billing details, and create a ready-to-share invoice." />
      <ProformaInvoiceForm customers={customers} leads={leadOptions} initial={{ customerId: defaults.customer?.id ?? params.customerId ?? "", leadId: defaults.lead?.id ?? params.leadId ?? "", companyName: defaults.companyName, tripId: defaults.tripId, items: defaults.items, details: defaults.details }} />
    </div>
  );
}
