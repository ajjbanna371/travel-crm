"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { PermissionGroup } from "@/features/permissions/permissions.types";

type PermissionMatrixProps = {
  groups: PermissionGroup[];
  selectedIds?: string[];
  readonly?: boolean;
  onChange?: (permissionIds: string[]) => void;
};

export function PermissionMatrix({ groups, selectedIds = [], readonly = false, onChange }: PermissionMatrixProps) {
  const [query, setQuery] = useState("");
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const filteredGroups = groups
    .map((group) => ({
      ...group,
      permissions: group.permissions.filter((permission) => `${permission.key} ${permission.label} ${permission.description ?? ""}`.toLowerCase().includes(query.toLowerCase()))
    }))
    .filter((group) => group.permissions.length > 0);

  function togglePermission(permissionId: string) {
    if (readonly || !onChange) return;
    const next = new Set(selected);
    if (next.has(permissionId)) next.delete(permissionId);
    else next.add(permissionId);
    onChange(Array.from(next));
  }

  function toggleModule(permissionIds: string[]) {
    if (readonly || !onChange) return;
    const next = new Set(selected);
    const allSelected = permissionIds.every((id) => next.has(id));
    for (const id of permissionIds) {
      if (allSelected) next.delete(id);
      else next.add(id);
    }
    onChange(Array.from(next));
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Permission matrix</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{selected.size} selected</p>
          </div>
          <div className="relative md:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search permissions..." className="pl-9" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[640px] overflow-auto">
          {filteredGroups.map((group) => {
            const ids = group.permissions.map((permission) => permission.id);
            const moduleSelected = ids.every((id) => selected.has(id));
            return (
              <section key={group.module}>
                <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-muted/80 px-4 py-2 backdrop-blur">
                  <h3 className="font-heading text-sm font-semibold">{group.module}</h3>
                  {!readonly ? (
                    <Button type="button" variant="ghost" size="sm" onClick={() => toggleModule(ids)}>
                      {moduleSelected ? "Clear module" : "Select module"}
                    </Button>
                  ) : null}
                </div>
                <div className="divide-y">
                  {group.permissions.map((permission) => (
                    <label key={permission.id} className="grid cursor-pointer gap-2 px-4 py-3 md:grid-cols-[24px_220px_1fr] md:items-center">
                      <input type="checkbox" disabled={readonly} checked={selected.has(permission.id)} onChange={() => togglePermission(permission.id)} />
                      <span className="font-mono text-xs text-muted-foreground">{permission.key}</span>
                      <span>
                        <span className="block text-sm font-medium">{permission.label}</span>
                        <span className="block text-xs text-muted-foreground">{permission.description}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
