import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { hasPermission, requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { PackageWizard } from "@/features/packages/components/package-wizard";
import { getPackageById } from "@/features/packages/packages.service";

export default async function EditPackagePage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("package.update");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const pkg = await getPackageById(context, id);
  if (!pkg) notFound();
  return <div className="space-y-6"><PageHeader eyebrow="Packages" title="Edit Package" description="Update package details, pricing, policies, dates, and media foundation." /><PackageWizard pkg={pkg} canPublish={await hasPermission("package.publish")} /></div>;
}
