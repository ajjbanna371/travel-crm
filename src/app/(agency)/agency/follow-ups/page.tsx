import Link from "next/link";
import { CalendarDays, CheckCircle2, Clock3, KanbanSquare, Plus, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { completeLeadFollowUpAction } from "@/features/leads/leads.actions";
import { LEAD_STATUSES } from "@/features/leads/leads.constants";
import { getStaffOptions, listLeadFollowUps } from "@/features/leads/leads.service";

export default async function FollowUpsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("lead.view");
  const params = await searchParams;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const [followUps, staff] = await Promise.all([
      listLeadFollowUps(context, {
        status: params.status === "open" ? "open" : params.status === "completed" ? "completed" : undefined,
        overdue: params.overdue === "true",
        assignedTo: params.assignedTo || undefined,
        search: params.search || undefined,
        page: Number(params.page || 1),
        pageSize: 50
      }),
    getStaffOptions(context)
  ]);

  const openCount = followUps.rows.filter((item) => !item.isCompleted).length;
  const overdueCount = followUps.rows.filter((item) => !item.isCompleted && item.followUpAt < new Date()).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="CRM" title="Follow-ups" description="All scheduled lead follow-ups, overdue calls, and completion tracking." />
        <div className="flex gap-2">
          <Link href="/agency/leads/kanban"><Button variant="outline"><KanbanSquare className="h-4 w-4" /> Kanban</Button></Link>
          <Link href="/agency/leads/new"><Button><Plus className="h-4 w-4" /> New lead</Button></Link>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Metric label="Total follow-ups" value={followUps.total} />
        <Metric label="Open follow-ups" value={openCount} tone="warning" />
        <Metric label="Overdue" value={overdueCount} tone="danger" />
      </div>

      <form className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-4 xl:grid-cols-8">
        <Input name="search" placeholder="Search follow-ups..." defaultValue={params.search} className="md:col-span-2" />
        <Select name="status" defaultValue={params.status ?? ""}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="completed">Completed</option>
        </Select>
        <Select name="assignedTo" defaultValue={params.assignedTo ?? ""}>
          <option value="">All staff</option>
          {staff.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
        </Select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="overdue" value="true" defaultChecked={params.overdue === "true"} />
          Overdue only
        </label>
        <div className="flex gap-2 md:col-span-4 xl:col-span-8">
          <Button>Apply filters</Button>
          <Link href="/agency/follow-ups"><Button type="button" variant="outline">Reset</Button></Link>
        </div>
      </form>

      {followUps.rows.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {followUps.rows.map((followUp) => (
            <Card key={followUp.id} className="rounded-2xl">
              <CardHeader className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-muted-foreground">{followUp.leadName}</p>
                    <CardTitle className="text-lg">{followUp.title}</CardTitle>
                  </div>
                  <StatusBadge tone={followUp.isCompleted ? "success" : followUp.followUpAt < new Date() ? "danger" : "warning"}>
                    {followUp.isCompleted ? "Completed" : followUp.followUpAt < new Date() ? "Overdue" : "Open"}
                  </StatusBadge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-4 pt-0">
                <div className="grid gap-3 text-sm md:grid-cols-2">
                  <Info icon={Clock3} label="When" value={followUp.followUpAt.toLocaleString("en-IN")} />
                  <Info icon={UserRound} label="Assigned to" value={followUp.assignedToName || "Unassigned"} />
                  <Info icon={CalendarDays} label="Lead phone" value={followUp.leadPhone} />
                  <Info icon={CheckCircle2} label="Lead destination" value={followUp.leadDestination || "No destination"} />
                </div>
                {followUp.notes ? <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">{followUp.notes}</p> : null}
                <div className="flex flex-wrap gap-2">
                  <Link href={`/agency/leads/${followUp.leadId}`}><Button size="sm" variant="outline">Open lead</Button></Link>
                  {!followUp.isCompleted ? (
                    <form action={completeLeadFollowUpAction as unknown as (fd: FormData) => Promise<void>}>
                      <input type="hidden" name="leadId" value={followUp.leadId} />
                      <input type="hidden" name="followUpId" value={followUp.id} />
                      <Button size="sm">Mark complete</Button>
                    </form>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="rounded-2xl">
          <CardContent className="grid min-h-52 place-items-center p-6 text-center text-muted-foreground">
            No follow-ups found.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Metric({ label, value, tone = "neutral" }: { label: string; value: number; tone?: "neutral" | "success" | "warning" | "info" | "danger" }) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
          <StatusBadge tone={tone}><Clock3 className="h-3 w-3" /></StatusBadge>
        </div>
        <p className="mt-3 text-2xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}

function Info({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div>
        <p className="font-medium">{label}</p>
        <p className="mt-1 text-muted-foreground">{value}</p>
      </div>
    </div>
  );
}
