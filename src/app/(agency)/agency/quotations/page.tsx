import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { QuotationTable } from "@/features/quotations/components/quotation-table";
import { listQuotations } from "@/features/quotations/quotations.service";

export default async function QuotationsPage() {
  const tenant = await requireTenant();
  await requirePermission("quotation.view");
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const rows = await listQuotations(context);
  return <div className="space-y-6"><div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><PageHeader eyebrow="Sales" title="Quotations" description="Create, revise, send, and track lead-connected quotation snapshots." /><Link href="/agency/quotations/create"><Button><Plus className="h-4 w-4" /> New quotation</Button></Link></div>{rows.length ? <QuotationTable quotations={rows} /> : <Card className="rounded-xl"><CardContent className="grid min-h-52 place-items-center p-6 text-center"><div><p className="text-muted-foreground">No quotations created yet.</p><Link href="/agency/quotations/create"><Button className="mt-4"><Plus className="h-4 w-4" /> Create quotation</Button></Link></div></CardContent></Card>}</div>;
}
