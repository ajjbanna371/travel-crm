import Link from "next/link";
import { Plus, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { listRoles } from "@/features/roles/roles.service";

export default async function RolesPage() {
  await requirePermission("role.view");
  const tenant = await requireTenant();
  const roles = await listRoles(tenant.agencyId);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title="Roles" description="Manage agency roles and their permission sets." />
      <div className="flex justify-end">
        <Link href="/agency/settings/roles/new">
          <Button>
            <Plus className="h-4 w-4" />
            New role
          </Button>
        </Link>
      </div>
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="grid grid-cols-[1fr_120px_120px_120px] border-b bg-muted/60 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          <span>Role</span>
          <span>Type</span>
          <span>Permissions</span>
          <span>Actions</span>
        </div>
        {roles.map((role) => (
          <div key={role.id} className="grid grid-cols-[1fr_120px_120px_120px] items-center border-b px-4 py-3 text-sm last:border-b-0">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <div>
                <p className="font-medium">{role.name}</p>
                <p className="text-xs text-muted-foreground">{role.description}</p>
              </div>
            </div>
            <StatusBadge tone={role.isSystem ? "info" : "neutral"}>{role.isSystem ? "System" : "Custom"}</StatusBadge>
            <span>{role.permissionCount}</span>
            <Link href={`/agency/settings/roles/${role.id}`} className="font-medium text-primary">
              Edit
            </Link>
          </div>
        ))}
      </section>
    </div>
  );
}
