"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { assignRoleToUserAction } from "@/features/roles/roles.actions";

export function AssignRoleDialog({ userId, roles }: { userId: string; roles: Array<{ id: string; name: string }> }) {
  const [isPending, startTransition] = useTransition();

  function assign(formData: FormData) {
    const roleId = String(formData.get("roleId") ?? "");
    startTransition(async () => {
      const result = await assignRoleToUserAction({ userId, roleId });
      if (result.success) toast.success(result.message ?? "Role assigned");
      else toast.error(result.error);
    });
  }

  return (
    <form action={assign} className="flex gap-2">
      <Select name="roleId" className="min-w-44">
        {roles.map((role) => (
          <option key={role.id} value={role.id}>
            {role.name}
          </option>
        ))}
      </Select>
      <Button size="sm" disabled={isPending}>
        Assign
      </Button>
    </form>
  );
}
