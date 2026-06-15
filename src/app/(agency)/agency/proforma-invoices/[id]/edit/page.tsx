import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { ProformaInvoiceForm } from "@/features/proforma-invoices/components/proforma-invoice-form";
import { getProformaInvoiceById, listProformaCustomerOptions, listProformaLeadOptions } from "@/features/proforma-invoices/proforma-invoices.service";

export default async function EditProformaInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("proforma.update");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [detail, customers, leads] = await Promise.all([getProformaInvoiceById(context, id), listProformaCustomerOptions(context), listProformaLeadOptions(context)]);
  if (!detail) notFound();
  const leadOptions = leads.map((lead) => ({ ...lead, travelDate: lead.travelDate ? lead.travelDate.toISOString().slice(0, 10) : null, tripEndDate: lead.tripEndDate ? lead.tripEndDate.toISOString().slice(0, 10) : null }));
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Proforma Invoice" title="Edit Proforma" description="Update company, trip, description, and amount details." />
      <ProformaInvoiceForm customers={customers} leads={leadOptions} initial={{ id: detail.invoice.id, customerId: detail.invoice.customerId, leadId: detail.invoice.leadId, companyName: detail.invoice.companyName, tripId: detail.invoice.tripId, items: detail.invoice.items, details: detail.invoice.details ?? {} }} />
    </div>
  );
}
