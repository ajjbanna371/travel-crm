import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit, ReceiptText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { QuotationActions } from "@/features/quotations/components/quotation-actions";
import { QuotationDeleteDialog } from "@/features/quotations/components/quotation-delete-dialog";
import { QuotationDetail } from "@/features/quotations/components/quotation-detail";
import { getQuotationById } from "@/features/quotations/quotations.service";

export default async function QuotationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("quotation.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const row = await getQuotationById(context, id);
  if (!row) notFound();
  return <div className="space-y-6"><div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><PageHeader eyebrow="Quotation" title={row.quotation.quotationNumber} description={`${row.leadName} · ${row.destination || "Trip quotation"}`} /><div className="flex flex-wrap gap-2">{row.quotation.bookingId ? <Link href={`/agency/bookings/${row.quotation.bookingId}`}><Button variant="outline"><ReceiptText className="h-4 w-4" /> Booking</Button></Link> : null}<Link href={`/agency/quotations/${id}/edit`}><Button variant="outline"><Edit className="h-4 w-4" /> Edit</Button></Link><QuotationActions quotationId={id} status={row.quotation.status} /><QuotationDeleteDialog quotationId={id} redirectAfterDelete /></div></div><QuotationDetail quotation={row.quotation} /></div>;
}
