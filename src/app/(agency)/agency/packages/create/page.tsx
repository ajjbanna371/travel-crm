import { PageHeader } from "@/components/layout/page-header";
import { hasPermission, requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { PackageWizard } from "@/features/packages/components/package-wizard";

export default async function CreatePackagePage() {
  await requireTenant();
  await requirePermission("package.create");
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Packages" title="Create Package" description="Create package details, pricing, descriptions, policies, dates, and media." />
      <PackageWizard canPublish={await hasPermission("package.publish")} />
    </div>
  );
}
