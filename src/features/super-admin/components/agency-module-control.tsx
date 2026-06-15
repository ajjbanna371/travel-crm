"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { updateAgencyModulesAction } from "../super-admin.actions";
import { DEFAULT_AGENCY_MODULES, SUPER_ADMIN_MODULES } from "../super-admin.constants";

const formAction = updateAgencyModulesAction as unknown as (formData: FormData) => Promise<void>;

type AgencyOption = { id: string; name: string };
type ModuleRow = { moduleKey: string; isEnabled: boolean };

export function AgencyModuleControl({ agencies, selectedAgencyId, enabledModules = [] }: { agencies: AgencyOption[]; selectedAgencyId?: string; enabledModules?: ModuleRow[] }) {
  const enabled = new Set(enabledModules.filter((item) => item.isEnabled).map((item) => item.moduleKey));
  const selected = selectedAgencyId || agencies[0]?.id;
  return (
    <Card className="rounded-lg">
      <CardHeader className="p-4"><CardTitle className="text-base">Agency Module Access</CardTitle></CardHeader>
      <CardContent className="p-4 pt-0">
        <form action="/super-admin/module-controls" className="mb-4 max-w-md">
          <Select name="agencyId" defaultValue={selected} onChange={(event) => event.currentTarget.form?.submit()}>
            {agencies.map((agency) => <option key={agency.id} value={agency.id}>{agency.name}</option>)}
          </Select>
        </form>
        {selected ? (
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="agencyId" value={selected} />
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {SUPER_ADMIN_MODULES.map((moduleKey) => (
                <label key={moduleKey} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <span>{moduleKey}</span>
                  <input type="checkbox" name="modules" value={moduleKey} defaultChecked={enabledModules.length ? enabled.has(moduleKey) : DEFAULT_AGENCY_MODULES.includes(moduleKey)} />
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <Button>Save module access</Button>
              <Button type="button" variant="outline">Default modules</Button>
              <Button type="button" variant="outline">Disable all</Button>
            </div>
          </form>
        ) : (
          <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">Create an agency before configuring module access.</div>
        )}
      </CardContent>
    </Card>
  );
}
