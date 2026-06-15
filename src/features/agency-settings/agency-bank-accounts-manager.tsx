"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createAgencyBankAccountAction, deleteAgencyBankAccountAction, updateAgencyBankAccountAction } from "./agency-bank-accounts.actions";

type BankAccount = {
  id: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  branchLocation: string;
};

type Props = {
  accounts: BankAccount[];
};

const emptyForm = {
  bankName: "",
  accountNumber: "",
  ifscCode: "",
  branchLocation: ""
};

export function AgencyBankAccountsManager({ accounts }: Props) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BankAccount | null>(null);
  const [pending, startTransition] = useTransition();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const sortedAccounts = useMemo(() => accounts, [accounts]);

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (account: BankAccount) => {
    setEditing(account);
    setOpen(true);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (editing) formData.set("id", editing.id);

    startTransition(async () => {
      const result = editing ? await updateAgencyBankAccountAction(formData) : await createAgencyBankAccountAction(formData);
      if (!result.success) {
        toast.error(result.error ?? "Could not save bank account.");
        return;
      }
      toast.success(result.message ?? "Saved.");
      setOpen(false);
      setEditing(null);
    });
  };

  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Bank accounts</h2>
          <p className="mt-1 text-sm text-muted-foreground">Add multiple bank accounts and update them whenever the agency changes its payout details.</p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add bank account
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {sortedAccounts.length ? (
          sortedAccounts.map((account) => (
            <article key={account.id} className="rounded-xl border bg-muted/20 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{account.bankName}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">IFSC {account.ifscCode}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button type="button" variant="ghost" size="icon" onClick={() => openEdit(account)} aria-label="Edit bank account">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" onClick={() => setDeleteId(account.id)} aria-label="Delete bank account">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <dl className="mt-4 grid gap-2 text-sm">
                <Row label="Account number" value={account.accountNumber} />
                <Row label="Branch" value={account.branchLocation} />
              </dl>
            </article>
          ))
        ) : (
          <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">No bank accounts added yet.</div>
        )}
      </div>

      <Modal
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setEditing(null);
        }}
        title={editing ? "Edit bank account" : "Add bank account"}
        description="Store one or more bank accounts for customer receipts and payout details."
      >
        <form className="grid gap-4" onSubmit={submit}>
          <Field name="bankName" label="Bank name" defaultValue={editing?.bankName ?? emptyForm.bankName} />
          <Field name="accountNumber" label="Account number" defaultValue={editing?.accountNumber ?? emptyForm.accountNumber} />
          <Field name="ifscCode" label="IFSC code" defaultValue={editing?.ifscCode ?? emptyForm.ifscCode} />
          <Field name="branchLocation" label="Branch location" defaultValue={editing?.branchLocation ?? emptyForm.branchLocation} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {editing ? "Update account" : "Add account"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Remove bank account"
        description="This will archive the selected bank account from the settings page."
        onOpenChange={(next) => {
          if (!next) setDeleteId(null);
        }}
        onConfirm={() => {
          if (!deleteId) return;
          startTransition(async () => {
            const formData = new FormData();
            formData.set("id", deleteId);
            const result = await deleteAgencyBankAccountAction(formData);
            if (!result.success) toast.error(result.error ?? "Could not remove bank account.");
            else toast.success(result.message ?? "Removed.");
            setDeleteId(null);
          });
        }}
      />
    </section>
  );
}

function Field({ name, label, defaultValue }: { name: string; label: string; defaultValue: string }) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} className="mt-2" defaultValue={defaultValue} required />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="max-w-[65%] text-right font-medium">{value}</dd>
    </div>
  );
}
