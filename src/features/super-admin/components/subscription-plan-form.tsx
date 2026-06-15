import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createSubscriptionPlanAction } from "../super-admin.actions";
import { SUPER_ADMIN_MODULES } from "../super-admin.constants";

const formAction = createSubscriptionPlanAction as unknown as (formData: FormData) => Promise<void>;

export function SubscriptionPlanForm() {
  return (
    <Card className="rounded-lg">
      <CardHeader className="p-4"><CardTitle className="text-base">Create Subscription Plan</CardTitle></CardHeader>
      <CardContent className="p-4 pt-0">
        <form action={formAction} className="grid gap-4 md:grid-cols-2">
          <Field name="name" label="Plan name" />
          <Field name="priceMonthly" label="Monthly price" type="number" />
          <Field name="priceYearly" label="Yearly price" type="number" />
          <Field name="maxUsers" label="Max users" type="number" />
          <Field name="maxDrivers" label="Max drivers" type="number" />
          <Field name="maxVehicles" label="Max vehicles" type="number" />
          <Field name="maxPackages" label="Max packages" type="number" />
          <div className="md:col-span-2">
            <Label>Description</Label>
            <Textarea name="description" className="mt-2" />
          </div>
          <div className="md:col-span-2">
            <Label>Modules</Label>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {SUPER_ADMIN_MODULES.map((moduleKey) => (
                <label key={moduleKey} className="flex items-center gap-2 rounded-lg border p-2 text-sm">
                  <input type="checkbox" name="modules" value={moduleKey} defaultChecked />
                  {moduleKey}
                </label>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isActive" defaultChecked />
            Active plan
          </label>
          <div className="md:col-span-2"><Button>Create plan</Button></div>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ name, label, type = "text" }: { name: string; label: string; type?: string }) {
  return <div><Label htmlFor={name}>{label}</Label><Input id={name} name={name} type={type} className="mt-2" required /></div>;
}
