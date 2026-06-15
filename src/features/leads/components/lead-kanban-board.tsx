import Link from "next/link";
import { CalendarDays, Phone, UserRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isLeadStatus, LEAD_STATUSES } from "../leads.constants";
import { LeadStatusBadge } from "./lead-status-badge";
import { LeadKanbanStatusActions } from "./lead-kanban-status-actions";

type Lead = {
  id: string;
  name: string;
  phone: string;
  destination: string | null;
  travelDate: Date | null;
  assignedStaffName: string | null;
  status: string;
};

export function LeadKanbanBoard({ leads }: { leads: Lead[] }) {
  const columns = LEAD_STATUSES.map((status) => ({ status, leads: leads.filter((lead) => lead.status === status) }));

  return (
    <div className="overflow-x-auto pb-2">
      <div className="grid min-w-[1180px] grid-cols-6 gap-4">
        {columns.map((column) => (
          <Card key={column.status} className="rounded-xl">
            <CardHeader className="border-b p-4">
              <CardTitle className="flex items-center justify-between gap-3 text-sm">
                <LeadStatusBadge status={column.status} />
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{column.leads.length}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-3">
              {column.leads.length ? column.leads.map((lead) => (
                <div key={lead.id} className="rounded-lg border bg-background p-3 text-sm shadow-sm">
                  <Link href={`/agency/leads/${lead.id}`} className="block hover:text-primary">
                    <p className="font-semibold">{lead.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{lead.destination || "No destination"}</p>
                  </Link>
                  <div className="mt-3 space-y-2 text-xs text-muted-foreground">
                    <Info icon={Phone} value={lead.phone} />
                    <Info icon={CalendarDays} value={lead.travelDate ? lead.travelDate.toLocaleDateString("en-IN") : "No travel date"} />
                    <Info icon={UserRound} value={lead.assignedStaffName || "Unassigned"} />
                  </div>
                  <div className="mt-3">
                    {isLeadStatus(lead.status) ? <LeadKanbanStatusActions leadId={lead.id} status={lead.status} /> : null}
                  </div>
                </div>
              )) : <div className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">No leads in this stage.</div>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Info({ icon: Icon, value }: { icon: React.ComponentType<{ className?: string }>; value: string }) {
  return <div className="flex items-center gap-2"><Icon className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{value}</span></div>;
}
