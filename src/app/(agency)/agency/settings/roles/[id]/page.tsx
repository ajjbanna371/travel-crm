import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { RoleForm } from "@/features/roles/components/role-form";
import { RolePermissionEditor } from "@/features/roles/components/role-permission-editor";
import { getPermissionsByModule } from "@/features/permissions/permissions.service";
import { getRoleById, getRolePermissions } from "@/features/roles/roles.service";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";

export default async function EditRolePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("role.update");
  const tenant = await requireTenant();
  const { id } = await params;
  const role = await getRoleById(tenant.agencyId, id);
  if (!role) notFound();
  const [groups, rolePermissionRows] = await Promise.all([getPermissionsByModule(), getRolePermissions(role.id)]);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title={role.name} description="Edit role metadata and permission assignments." />
      <RoleForm mode="edit" role={role} />
      <RolePermissionEditor roleId={role.id} groups={groups} selectedPermissionIds={rolePermissionRows.map((permission) => permission.id)} />
    </div>
  );
}
