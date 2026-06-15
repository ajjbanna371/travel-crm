import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireSuperAdmin } from "@/lib/current-user";
import { updatePlatformSettingsAction } from "@/features/super-admin/super-admin.actions";
import { PlatformBooleanToggle } from "@/features/super-admin/components/platform-boolean-toggle";
import { SUPER_ADMIN_MODULES } from "@/features/super-admin/super-admin.constants";
import { getPlatformSettings } from "@/features/super-admin/super-admin.service";

const settingsAction = updatePlatformSettingsAction as unknown as (formData: FormData) => Promise<void>;

export default async function SettingsPage() {
  await requireSuperAdmin();
  const settings = await getPlatformSettings();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Platform" title="Platform Settings" description="Foundation settings for branding, trials, default modules, maintenance mode, and notifications." />
      <Card className="rounded-lg">
        <CardHeader className="p-4"><CardTitle className="text-base">General Settings</CardTitle></CardHeader>
        <CardContent className="p-4 pt-0">
          <form action={settingsAction} className="grid gap-4 md:grid-cols-2">
            <Field name="platformName" label="Platform name" defaultValue={settings.platformName} />
            <Field name="logoUrl" label="Platform logo URL" defaultValue={settings.logoUrl} required={false} />
            <Field name="supportEmail" label="Support email" type="email" defaultValue={settings.supportEmail} />
            <Field name="defaultTrialDays" label="Default trial days" type="number" defaultValue={String(settings.defaultTrialDays)} />
            <div className="md:col-span-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Platform logo upload placeholder. Wire file assets once media storage is added.</div>
            <div className="md:col-span-2">
              <Label>Default enabled modules</Label>
              <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {SUPER_ADMIN_MODULES.map((moduleKey) => <label key={moduleKey} className="flex items-center gap-2 rounded-lg border p-2 text-sm"><input type="checkbox" name="defaultEnabledModules" value={moduleKey} defaultChecked={settings.defaultEnabledModules.includes(moduleKey)} />{moduleKey}</label>)}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="maintenanceMode" defaultChecked={settings.maintenanceMode} /> Maintenance mode placeholder</label>
            <div className="md:col-span-2 grid gap-2 sm:grid-cols-2">
              <PlatformBooleanToggle name="showBlogsPage" label="Show public blog page" defaultChecked={settings.showBlogsPage} />
              <PlatformBooleanToggle name="showGalleryPage" label="Show public gallery page" defaultChecked={settings.showGalleryPage} />
            </div>
            <div className="md:col-span-2 grid gap-2 sm:grid-cols-3">
              <label className="flex items-center gap-2 rounded-lg border p-3 text-sm"><input type="checkbox" name="agencyApprovals" defaultChecked={settings.notificationSettings.agencyApprovals} /> Agency approvals</label>
              <label className="flex items-center gap-2 rounded-lg border p-3 text-sm"><input type="checkbox" name="subscriptionExpiry" defaultChecked={settings.notificationSettings.subscriptionExpiry} /> Subscription expiry</label>
              <label className="flex items-center gap-2 rounded-lg border p-3 text-sm"><input type="checkbox" name="paymentAlerts" defaultChecked={settings.notificationSettings.paymentAlerts} /> Payment alerts</label>
            </div>
            <div className="md:col-span-2"><Button>Save settings</Button></div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ name, label, type = "text", defaultValue, required = true }: { name: string; label: string; type?: string; defaultValue?: string; required?: boolean }) {
  return <div><Label htmlFor={name}>{label}</Label><Input id={name} name={name} type={type} defaultValue={defaultValue} required={required} className="mt-2" /></div>;
}
