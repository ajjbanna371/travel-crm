import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { PackagePricingForm } from "@/features/packages/components/package-pricing-form";
import { getPackageById } from "@/features/packages/packages.service";

export default async function PackagePricingPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("package.update");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const pkg = await getPackageById(context, id);
  if (!pkg) notFound();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Package Pricing" title={pkg.title} description="Update pricing values used by quotations and package PDFs." />
      <Card className="rounded-xl">
        <CardHeader className="p-4"><CardTitle className="text-base">Pricing</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0"><PackagePricingForm pkg={pkg} /></CardContent>
      </Card>
    </div>
  );
}
