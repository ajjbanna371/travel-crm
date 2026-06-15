import Link from "next/link";
import { Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LeadSourceBadge } from "./lead-source-badge";
import { LeadStatusBadge } from "./lead-status-badge";
import type { Lead } from "../leads.types";
export function LeadProfileCard({ lead, assignedStaffName }: { lead: Lead; assignedStaffName: string | null }) {
  const rows = [["Phone", lead.phone], ["WhatsApp", lead.whatsapp || "-"], ["Email", lead.email || "-"], ["Destination", lead.destination || "-"], ["Pickup point", lead.pickupLocation || "-"], ["Drop point", lead.dropLocation || "-"], ["Trip start date", lead.travelDate?.toLocaleDateString("en-IN") || "-"], ["Trip end date", lead.tripEndDate?.toLocaleDateString("en-IN") || "-"], ["Adults", String(lead.adults)], ["Children", String(lead.children)], ["Budget", lead.budget ? `Rs. ${Number(lead.budget).toLocaleString("en-IN")}` : "-"], ["Vehicle type", lead.vehicleType || "-"], ["Website page", lead.websitePage || "-"], ["Website form", lead.websiteFormName || "-"], ["Requested benefits", lead.requestedBenefits || "-"], ["Lead added", lead.createdAt.toLocaleDateString("en-IN")], ["Assigned staff", assignedStaffName || "Unassigned"], ["Notes", lead.notes || "-"]];
  return <Card className="rounded-2xl"><CardHeader className="flex-row items-start justify-between p-4"><div><CardTitle className="text-xl">{lead.name}</CardTitle><div className="mt-2 flex gap-2"><LeadSourceBadge source={lead.source} /><LeadStatusBadge status={lead.status} /></div></div><Link href={`/agency/leads/${lead.id}/edit`}><Button size="sm"><Edit className="h-4 w-4" /> Edit</Button></Link></CardHeader><CardContent className="space-y-3 p-4 pt-0">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 text-sm"><span className="text-muted-foreground">{k}</span><span className="text-right font-medium">{v}</span></div>)}</CardContent></Card>;
}
