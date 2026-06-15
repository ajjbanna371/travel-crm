import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { CustomerBookingsCard } from "@/features/customers/components/customer-bookings-card";
import { CustomerCommunicationCard } from "@/features/customers/components/customer-communication-card";
import { CustomerDocumentsCard } from "@/features/customers/components/customer-documents-card";
import { CustomerPaymentsCard } from "@/features/customers/components/customer-payments-card";
import { CustomerProfileCard } from "@/features/customers/components/customer-profile-card";
import { CustomerQuotationCard } from "@/features/proforma-invoices/components/customer-quotation-card";
import { CustomerTimeline } from "@/features/customers/components/customer-timeline";
import { CustomerProformaCard } from "@/features/proforma-invoices/components/customer-proforma-card";
import { getCustomerBookingHistory, getCustomerById, getCustomerCommunicationHistory, getCustomerDocuments, getCustomerPaymentHistory, getCustomerTimeline } from "@/features/customers/customers.service";
import { listCustomerProformaInvoices } from "@/features/proforma-invoices/proforma-invoices.service";

export default async function CustomerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("customer.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const customer = await getCustomerById(context, id);
  if (!customer) notFound();
  const [documents, bookings, payments, messages, timeline, proformas] = await Promise.all([
    getCustomerDocuments(context, id),
    getCustomerBookingHistory(context, id),
    getCustomerPaymentHistory(context, id),
    getCustomerCommunicationHistory(context, id),
    getCustomerTimeline(context, id),
    listCustomerProformaInvoices(context, id)
  ]);
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border bg-muted/10 p-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Customer Profile" title={customer.name} description="Profile, documents, timeline, bookings, payments, and communication foundation." />
        <Link href={`/agency/customers/${customer.id}/edit`}><Button><Edit className="h-4 w-4" /> Edit customer</Button></Link>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <Metric label="Bookings" value={bookings.length} />
        <Metric label="Payments" value={payments.length} />
        <Metric label="Proformas" value={proformas.length} />
        <Metric label="Messages" value={messages.length} />
      </div>
      <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <CustomerProfileCard customer={customer} />
        <CustomerTimeline events={timeline} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <CustomerQuotationCard customer={customer} />
        <CustomerDocumentsCard customerId={customer.id} documents={documents} />
        <CustomerProformaCard customerId={customer.id} invoices={proformas} />
        <CustomerBookingsCard bookings={bookings} />
        <CustomerPaymentsCard payments={payments} />
        <CustomerCommunicationCard messages={messages} />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}
