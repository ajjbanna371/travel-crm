import { PageHeader } from "@/components/layout/page-header";
import { hasPermission, requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { PackageWizard } from "@/features/packages/components/package-wizard";

export default async function NewPackagePage() {
  await requireTenant();
  await requirePermission("package.create");
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Packages" title="New Package" description="Use the wizard to create pricing, descriptions, policies, dates, and media foundation." />
      <PackageWizard canPublish={await hasPermission("package.publish")} />
    </div>
  );
}
