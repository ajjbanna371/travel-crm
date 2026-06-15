"use client";

import { Save } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { upsertNotesAction } from "../itinerary.actions";
import type { Notes } from "../itinerary.types";

export function NotesBlockForm({ packageId, dayId, notes }: { packageId: string; dayId: string; notes?: Notes | null }) {
  const [pending, startTransition] = useTransition();
  return <form className="grid gap-3 md:grid-cols-3" onSubmit={(event) => { event.preventDefault(); const fd = new FormData(event.currentTarget); fd.set("packageId", packageId); fd.set("dayId", dayId); startTransition(async () => { const result = await upsertNotesAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><Field label="Special instructions"><Textarea name="specialInstructions" rows={4} defaultValue={notes?.specialInstructions ?? ""} /></Field><Field label="Customer notes"><Textarea name="customerNotes" rows={4} defaultValue={notes?.customerNotes ?? ""} /></Field><Field label="Internal admin notes"><Textarea name="internalAdminNotes" rows={4} defaultValue={notes?.internalAdminNotes ?? ""} /></Field><div className="md:col-span-3"><Button size="sm" disabled={pending}><Save className="h-4 w-4" /> {pending ? "Saving..." : "Save notes"}</Button></div></form>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>; }
