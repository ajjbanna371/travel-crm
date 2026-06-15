import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { createFastagTransactionAction } from "../fastag.actions";
import { FASTAG_PAYMENT_MODE_LABELS, FASTAG_PAYMENT_MODES } from "../fastag.constants";

type AccountOption = { id: string; fastagId: string; provider: string; vehicleNumber: string | null; currentBalance: string };

export function FastagTransactionForm({ accounts }: { accounts: AccountOption[] }) {
  const action = createFastagTransactionAction as unknown as (fd: FormData) => Promise<void>;
  return (
    <Card className="rounded-xl">
      <CardHeader><CardTitle>Add toll payment</CardTitle></CardHeader>
      <CardContent>
        <form action={action} className="grid gap-3 md:grid-cols-2">
          <Field label="FASTag bank account"><Select name="fastagAccountId" required><option value="">Select account</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.provider} · {account.fastagId} · {account.vehicleNumber} · ₹{Number(account.currentBalance).toLocaleString("en-IN")}</option>)}</Select></Field>
          <Field label="Payment mode"><Select name="paymentMode" defaultValue="FASTAG_DEDUCTION">{FASTAG_PAYMENT_MODES.map((mode) => <option key={mode} value={mode}>{FASTAG_PAYMENT_MODE_LABELS[mode]}</option>)}</Select></Field>
          <Field label="Amount"><Input name="amount" type="number" min="0" step="0.01" required /></Field>
          <Field label="Toll plaza"><Input name="tollPlaza" required /></Field>
          <Field label="Payment date and time"><Input name="transactionDate" type="datetime-local" required /></Field>
          <Field label="Provider transaction ID"><Input name="providerTransactionId" placeholder="Optional for FASTag deduction" /></Field>
          <Field label="Driver name"><Input name="driverName" placeholder="Required only for driver-paid cases" /></Field>
          <Field label="Notes"><Input name="notes" placeholder="FASTag not working, toll plaza not accepting, etc." /></Field>
          <Button className="md:col-span-2">Add toll payment</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>;
}
