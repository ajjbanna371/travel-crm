"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PermissionMatrix } from "@/features/roles/components/permission-matrix";
import { assignDirectPermissionsToUserAction } from "@/features/roles/roles.actions";
import type { PermissionGroup } from "@/features/permissions/permissions.types";

export function DirectPermissionEditor({
  userId,
  currentRole,
  inheritedPermissionKeys,
  groups,
  directPermissionIds
}: {
  userId: string;
  currentRole: string;
  inheritedPermissionKeys: string[];
  groups: PermissionGroup[];
  directPermissionIds: string[];
}) {
  const [selectedIds, setSelectedIds] = useState(directPermissionIds);
  const [isPending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      const result = await assignDirectPermissionsToUserAction({ userId, permissionIds: selectedIds });
      if (result.success) toast.success(result.message ?? "Direct permissions saved");
      else toast.error(result.error);
    });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-4 text-sm">
        <p className="font-semibold">Current role: {currentRole}</p>
        <p className="mt-1 text-muted-foreground">{inheritedPermissionKeys.length} inherited permissions. Direct permissions are additive.</p>
      </div>
      <PermissionMatrix groups={groups} selectedIds={selectedIds} onChange={setSelectedIds} />
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => setSelectedIds([])} type="button">
          Clear direct permissions
        </Button>
        <Button onClick={save} disabled={isPending}>
          {isPending ? "Saving..." : "Save direct permissions"}
        </Button>
      </div>
    </div>
  );
}
