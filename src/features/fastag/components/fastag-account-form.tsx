import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { FASTAG_PROVIDERS } from "../fastag.constants";
import { createFastagAccountByVehicleNumberAction } from "../fastag.actions";

type VehicleOption = { id: string; name: string; number: string };

export function FastagAccountForm({ vehicles }: { vehicles: VehicleOption[] }) {
  const action = createFastagAccountByVehicleNumberAction as unknown as (fd: FormData) => Promise<void>;
  return (
    <Card className="rounded-xl">
      <CardHeader><CardTitle>Add FASTag account by vehicle number</CardTitle></CardHeader>
      <CardContent>
        <form action={action} className="grid gap-3 md:grid-cols-2">
          <Field label="Vehicle number"><Input name="vehicleNumber" list="fastag-vehicle-numbers" required placeholder="DL01AB1234" className="uppercase" /><datalist id="fastag-vehicle-numbers">{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.number}>{vehicle.name}</option>)}</datalist></Field>
          <Field label="Bank / provider"><Select name="provider" required>{FASTAG_PROVIDERS.map((provider) => <option key={provider}>{provider}</option>)}</Select></Field>
          <Field label="FASTag ID"><Input name="fastagId" required placeholder="FASTAG123" /></Field>
          <Field label="Current balance"><Input name="currentBalance" type="number" min="0" step="0.01" defaultValue="0" /></Field>
          <input type="hidden" name="isActive" value="true" />
          <Button className="md:col-span-2">Create FASTag account</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>;
}
