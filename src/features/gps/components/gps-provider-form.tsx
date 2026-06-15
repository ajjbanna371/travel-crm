import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createGpsProviderAction } from "../gps.actions";

export function GpsProviderForm() {
  const action = createGpsProviderAction as unknown as (fd: FormData) => Promise<void>;
  return (
    <Card className="rounded-xl">
      <CardHeader><CardTitle>Add GPS provider</CardTitle></CardHeader>
      <CardContent>
        <form action={action} className="grid gap-3 md:grid-cols-2">
          <Field label="Provider name"><Input name="name" required placeholder="Fleet provider" /></Field>
          <Field label="API base URL"><Input name="apiBaseUrl" type="url" required placeholder="https://api.provider.com" /></Field>
          <Field label="API key / token"><Input name="apiKeyEncrypted" required placeholder="Stored provider credential" /></Field>
          <input type="hidden" name="isActive" value="true" />
          <Button className="md:col-span-2">Create GPS provider</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>;
}
