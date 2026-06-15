import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Mail } from "lucide-react";
import { createLeadNoteAction, sendLeadPackageGmailAction } from "../leads.actions";
import { LeadAssignmentDialog } from "./lead-assignment-dialog";
import { LeadConvertDialog } from "./lead-convert-dialog";
import { LeadDeleteDialog } from "./lead-delete-dialog";
export function LeadQuickActions({ lead, staff, packages }: { lead: { id: string }; staff: { id: string; name: string }[]; packages: { id: string; title: string }[] }) {
  return <div className="flex flex-wrap gap-2"><Link href={`/agency/quotations/create?leadId=${lead.id}`}><Button size="sm" variant="outline">Create Quotation</Button></Link><Link href={`/agency/proforma-invoices/new?leadId=${lead.id}`}><Button size="sm" variant="outline">Generate Proforma</Button></Link><Link href={`/agency/bookings/new?leadId=${lead.id}`}><Button size="sm" variant="outline">Create Booking</Button></Link><LeadAssignmentDialog leadId={lead.id} staff={staff} /><LeadConvertDialog leadId={lead.id} packages={packages} /><form action={sendLeadPackageGmailAction as unknown as (fd: FormData) => Promise<void>}><input type="hidden" name="leadId" value={lead.id} /><Button size="sm" variant="outline"><Mail className="h-4 w-4" /> Send Gmail</Button></form><form action={createLeadNoteAction as unknown as (fd: FormData) => Promise<void>} className="flex gap-2"><input type="hidden" name="leadId" value={lead.id} /><input name="note" className="h-8 rounded-lg border bg-card px-3 text-sm" placeholder="Add note" /><Button size="sm" variant="outline">Add note</Button></form><LeadDeleteDialog leadId={lead.id} /></div>;
}
