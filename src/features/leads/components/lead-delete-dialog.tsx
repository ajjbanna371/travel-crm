"use client";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { deleteLeadAction } from "../leads.actions";
export function LeadDeleteDialog({ leadId, triggerClassName }: { leadId: string; triggerClassName?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false); const [pending, startTransition] = useTransition();
  return <><Button variant="danger" size="sm" className={triggerClassName} onClick={() => setOpen(true)}><Trash2 className="h-4 w-4" /> Delete</Button><Modal open={open} onOpenChange={setOpen} title="Archive lead" description="This lead will be archived. Converted records will remain."><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button variant="danger" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("id", leadId); const r = await deleteLeadAction(fd); if (r.success) { toast.success(r.message); router.push("/agency/leads"); } else { toast.error(r.error); } setOpen(false); })}>Archive</Button></div></Modal></>;
}
