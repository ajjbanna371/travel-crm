"use client";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { assignLeadAction } from "../leads.actions";
export function LeadAssignmentDialog({ leadId, staff, triggerClassName }: { leadId: string; staff: { id: string; name: string }[]; triggerClassName?: string }) {
  const [open, setOpen] = useState(false);
  return <><Button size="sm" variant="outline" className={triggerClassName} onClick={() => setOpen(true)}><UserPlus className="h-4 w-4" /> Assign</Button><Modal open={open} onOpenChange={setOpen} title="Assign lead"><form action={assignLeadAction as unknown as (fd: FormData) => Promise<void>} className="space-y-4"><input type="hidden" name="leadId" value={leadId} /><Select name="staffId"><option value="">Unassigned</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button>Assign</Button></div></form></Modal></>;
}
