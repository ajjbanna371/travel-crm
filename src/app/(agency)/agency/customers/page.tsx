import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { CustomerExportButton } from "@/features/customers/components/customer-export-button";
import { CustomerFilters } from "@/features/customers/components/customer-filters";
import { CustomerTable } from "@/features/customers/components/customer-table";
import { customerFiltersSchema } from "@/features/customers/customers.schema";
import { getCustomerStats, listCustomers } from "@/features/customers/customers.service";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("customer.view");
  const params = await searchParams;
  const parsed = customerFiltersSchema.parse({
    ...params,
    customerType: params.customerType ?? params.type,
    leadSource: params.leadSource ?? params.source
  });
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [result, stats] = await Promise.all([
    listCustomers(context, { ...parsed, status: parsed.status || undefined, customerType: parsed.customerType || undefined, leadSource: parsed.leadSource || undefined }),
    getCustomerStats(context)
  ]);
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="CRM" title="Customers" description="Manage tenant-safe customer records, documents, booking history, and communication foundations." />
        <div className="flex gap-2">
          <CustomerExportButton params={params} />
          <Link href="/agency/customers/new"><Button><Plus className="h-4 w-4" /> New customer</Button></Link>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <Metric label="Total customers" value={stats.total} />
        <Metric label="Converted" value={stats.converted} />
        <Metric label="Inactive" value={stats.inactive} />
      </div>
      <CustomerFilters params={params} />
      {result.rows.length ? <CustomerTable customers={result.rows.map((row) => ({ ...row, bookingsCount: Number(row.bookingsCount) }))} /> : <Card className="rounded-2xl"><CardContent className="grid min-h-52 place-items-center p-6 text-center"><div><Users className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-medium">Add your first customer to start building your travel CRM.</p><Link href="/agency/customers/new"><Button className="mt-4"><Plus className="h-4 w-4" /> Add customer</Button></Link></div></CardContent></Card>}
      <p className="text-sm text-muted-foreground">Showing page {result.page} · {result.total} total customers · bulk selection foundation is available in the table.</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <Card className="rounded-2xl"><CardContent className="p-4"><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></CardContent></Card>;
}
