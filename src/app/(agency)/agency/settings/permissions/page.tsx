import { PageHeader } from "@/components/layout/page-header";
import { PermissionMatrix } from "@/features/roles/components/permission-matrix";
import { getPermissionsByModule } from "@/features/permissions/permissions.service";
import { requirePermission } from "@/lib/permissions";

export default async function PermissionsPage() {
  await requirePermission("role.view");
  const groups = await getPermissionsByModule();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title="Permission matrix" description="Read-only catalog of all permissions available to agency roles." />
      <PermissionMatrix groups={groups} readonly />
    </div>
  );
}
