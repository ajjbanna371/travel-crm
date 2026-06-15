import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { createGpsMappingAction } from "../gps.actions";

type VehicleOption = { id: string; name: string; number: string };
type ProviderOption = { id: string; name: string; isActive: boolean };

export function GpsMappingForm({ vehicles, providers }: { vehicles: VehicleOption[]; providers: ProviderOption[] }) {
  const action = createGpsMappingAction as unknown as (fd: FormData) => Promise<void>;
  return (
    <Card className="rounded-xl">
      <CardHeader><CardTitle>Map GPS device to vehicle</CardTitle></CardHeader>
      <CardContent>
        <form action={action} className="grid gap-3 md:grid-cols-2">
          <Field label="Vehicle"><Select name="vehicleId" required><option value="">Select vehicle</option>{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.name} · {vehicle.number}</option>)}</Select></Field>
          <Field label="Provider"><Select name="providerId" required><option value="">Select provider</option>{providers.filter((provider) => provider.isActive).map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}</Select></Field>
          <Field label="Device ID"><Input name="deviceId" required /></Field>
          <Field label="Latitude"><Input name="lastLatitude" type="number" step="0.0000001" /></Field>
          <Field label="Longitude"><Input name="lastLongitude" type="number" step="0.0000001" /></Field>
          <Field label="Speed"><Input name="lastSpeed" type="number" step="0.01" /></Field>
          <Button className="md:col-span-2">Create GPS mapping</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>;
}
