import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { ProformaDownloadButtons, ProformaShareButtons } from "@/features/proforma-invoices/components/proforma-invoice-actions";
import { getProformaInvoiceById } from "@/features/proforma-invoices/proforma-invoices.service";

export default async function ProformaInvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("proforma.view");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const detail = await getProformaInvoiceById(context, id);
  if (!detail) notFound();
  const { invoice, customer, lead } = detail;
  const billingName = customer?.name ?? lead?.name ?? "Customer / Lead";
  const billingPhone = customer?.mobile ?? lead?.phone ?? "";
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Proforma Invoice" title={invoice.tripId} description={`${billingName} - ${invoice.companyName}`} />
        <Link href={`/agency/proforma-invoices/${invoice.id}/edit`}><Button><Edit className="h-4 w-4" /> Edit</Button></Link>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <Card className="rounded-xl">
          <CardHeader className="p-4"><CardTitle className="text-xl">Proforma Invoice</CardTitle></CardHeader>
          <CardContent className="space-y-5 p-4 pt-0">
            <div className="grid gap-3 rounded-lg border bg-muted/20 p-4 md:grid-cols-3">
              <Info label="Company Name" value={invoice.companyName} />
              <Info label="Trip ID" value={invoice.tripId} />
              <Info label="Billing Party" value={`${billingName}${billingPhone ? ` (${billingPhone})` : ""}`} />
            </div>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[560px] text-sm">
                <thead><tr className="border-b bg-muted/40 text-left"><th className="p-3">S.no.</th><th>Description</th><th className="text-right pr-3">Amount (INR)</th></tr></thead>
                <tbody>{invoice.items.map((item) => <tr key={item.serialNo} className="border-b"><td className="p-3">{item.serialNo}</td><td>{item.description}</td><td className="pr-3 text-right">₹{Number(item.amount).toLocaleString("en-IN")}</td></tr>)}</tbody>
                <tfoot><tr><td className="p-3 font-semibold" colSpan={2}>Total</td><td className="pr-3 text-right font-semibold">₹{Number(invoice.totalAmount).toLocaleString("en-IN")}</td></tr></tfoot>
              </table>
            </div>
          </CardContent>
        </Card>
        <div className="space-y-4">
          <Card className="rounded-xl">
            <CardHeader className="p-4"><CardTitle className="text-base">Easy Sharing Options</CardTitle></CardHeader>
            <CardContent className="space-y-3 p-4 pt-0">
              <p className="text-sm text-muted-foreground">Quickly share via WhatsApp or email.</p>
              <ProformaShareButtons invoiceId={invoice.id} />
            </CardContent>
          </Card>
          <Card className="rounded-xl">
            <CardHeader className="p-4"><CardTitle className="text-base">Supported Format</CardTitle></CardHeader>
            <CardContent className="space-y-3 p-4 pt-0">
              <p className="text-sm text-muted-foreground">Download Proforma Invoice format as TXT, DOC, or PDF.</p>
              <ProformaDownloadButtons invoiceId={invoice.id} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div>;
}
