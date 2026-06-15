"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updatePackageAction } from "../packages.actions";
import type { PackageDetail } from "../packages.types";

export function PackagePricingForm({ pkg }: { pkg: PackageDetail }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    startTransition(async () => {
      const result = await updatePackageAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      router.refresh();
    });
  }

  return (
    <form action={submit} className="space-y-4">
      <input type="hidden" name="id" value={pkg.id} />
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Starting price"><Input name="startingPrice" type="number" min={0} step="0.01" defaultValue={Number(pkg.startingPrice ?? 0)} /></Field>
        <Field label="Final price"><Input name="finalPrice" type="number" min={0} step="0.01" defaultValue={Number(pkg.finalPrice ?? 0)} /></Field>
        <Field label="Discount"><Input name="discount" type="number" min={0} step="0.01" defaultValue={Number(pkg.discount ?? 0)} /></Field>
      </div>
      <div className="flex gap-2"><Button disabled={pending}>{pending ? "Saving..." : "Save Pricing"}</Button><Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button></div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>;
}
