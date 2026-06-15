"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PermissionMatrix } from "@/features/roles/components/permission-matrix";
import { assignPermissionsToRoleAction } from "@/features/roles/roles.actions";
import type { PermissionGroup } from "@/features/permissions/permissions.types";

export function RolePermissionEditor({ roleId, groups, selectedPermissionIds }: { roleId: string; groups: PermissionGroup[]; selectedPermissionIds: string[] }) {
  const [permissionIds, setPermissionIds] = useState(selectedPermissionIds);
  const [isPending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      const result = await assignPermissionsToRoleAction({ roleId, permissionIds });
      if (result.success) toast.success(result.message ?? "Permissions saved");
      else toast.error(result.error);
    });
  }

  return (
    <div className="space-y-3">
      <PermissionMatrix groups={groups} selectedIds={permissionIds} onChange={setPermissionIds} />
      <div className="flex justify-end">
        <Button onClick={save} disabled={isPending}>
          {isPending ? "Saving..." : "Save permissions"}
        </Button>
      </div>
    </div>
  );
}
