"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createRoleAction, updateRoleAction } from "@/features/roles/roles.actions";

const roleFormSchema = z.object({
  name: z.string().trim().min(2, "Role name is required").max(80, "Role name must be 80 characters or less"),
  description: z.string().trim().max(500, "Description must be 500 characters or less").optional()
});

type RoleFormInput = z.infer<typeof roleFormSchema>;

type RoleFormProps = {
  mode: "create" | "edit";
  role?: { id: string; name: string; description: string | null };
};

export function RoleForm({ mode, role }: RoleFormProps) {
  const [isPending, startTransition] = useTransition();
  const form = useForm<RoleFormInput>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: role?.name ?? "",
      description: role?.description ?? "",
    }
  });

  function onSubmit(values: RoleFormInput) {
    startTransition(async () => {
      const result =
        mode === "create"
          ? await createRoleAction({ ...values, permissionIds: [] })
          : await updateRoleAction({
              roleId: role?.id,
              name: values.name,
              description: values.description
            });

      if (result.success) toast.success(result.message ?? "Saved");
      else toast.error(result.error);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === "create" ? "Create role" : "Edit role"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="name">Role name</Label>
            <Input id="name" {...form.register("name")} />
            {form.formState.errors.name ? <p className="text-sm text-destructive">{form.formState.errors.name.message}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...form.register("description")} />
            {form.formState.errors.description ? <p className="text-sm text-destructive">{form.formState.errors.description.message}</p> : null}
          </div>
          <Button disabled={isPending}>{isPending ? "Saving..." : "Save role"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
