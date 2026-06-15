import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { ProformaInvoiceTable } from "@/features/proforma-invoices/components/proforma-invoice-table";
import { listProformaInvoices } from "@/features/proforma-invoices/proforma-invoices.service";

export default async function ProformaInvoicesPage() {
  const tenant = await requireTenant();
  await requirePermission("proforma.view");
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const invoices = await listProformaInvoices(context);
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Billing" title="Proforma Invoices" description="Create, download, and share customer proforma invoices in TXT, DOC, and PDF formats." />
        <Link href="/agency/proforma-invoices/new"><Button><Plus className="h-4 w-4" /> New Proforma</Button></Link>
      </div>
      {invoices.length ? <ProformaInvoiceTable invoices={invoices} /> : <Card className="rounded-xl"><CardContent className="grid min-h-52 place-items-center p-6 text-center text-muted-foreground">No proforma invoices found.</CardContent></Card>}
    </div>
  );
}
