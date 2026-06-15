import { PageHeader } from "@/components/layout/page-header";
import { RoleForm } from "@/features/roles/components/role-form";
import { requirePermission } from "@/lib/permissions";

export default async function NewRolePage() {
  await requirePermission("role.create");
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title="Create role" description="Create a custom role for this agency." />
      <RoleForm mode="create" />
    </div>
  );
}
