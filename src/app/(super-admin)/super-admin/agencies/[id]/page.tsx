import { notFound } from "next/navigation";
import { Ban, Bell, PauseCircle, PlayCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSuperAdmin } from "@/lib/current-user";
import { AgencyApprovalDialog } from "@/features/super-admin/components/agency-approval-dialog";
import { AgencyModuleControl } from "@/features/super-admin/components/agency-module-control";
import { AgencyPlanDialog } from "@/features/super-admin/components/agency-plan-dialog";
import { AgencyRejectionDialog } from "@/features/super-admin/components/agency-rejection-dialog";
import { AgencyStatusBadge } from "@/features/super-admin/components/agency-status-badge";
import { deactivateAgencyAction, reactivateAgencyAction, suspendAgencyAction } from "@/features/super-admin/super-admin.actions";
import { getAgencyById, listAgencies, listSubscriptionPlans } from "@/features/super-admin/super-admin.service";

const suspendAction = suspendAgencyAction as unknown as (formData: FormData) => Promise<void>;
const deactivateAction = deactivateAgencyAction as unknown as (formData: FormData) => Promise<void>;
const reactivateAction = reactivateAgencyAction as unknown as (formData: FormData) => Promise<void>;

export default async function AgencyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSuperAdmin();
  const { id } = await params;
  const [detail, plans, allAgencies] = await Promise.all([getAgencyById(id), listSubscriptionPlans(), listAgencies()]);
  if (!detail) notFound();
  const { agency, owner, subscription, modules, counts, recentActivity } = detail;
  const planOptions = plans.filter((plan) => plan.isActive).map((plan) => ({ id: plan.id, name: plan.name }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Agency Detail" title={agency.name} description={`${agency.ownerName} · ${agency.ownerEmail}`} />
        <div className="flex flex-wrap gap-2">
          <AgencyStatusBadge status={agency.status} />
          {(agency.status === "PENDING" || agency.status === "REJECTED") ? <AgencyApprovalDialog agencyId={agency.id} plans={planOptions} /> : null}
          {agency.status === "PENDING" ? <AgencyRejectionDialog agencyId={agency.id} /> : null}
          <AgencyPlanDialog agencyId={agency.id} plans={planOptions} />
          <form action={suspendAction}><input type="hidden" name="id" value={agency.id} /><Button variant="danger" size="sm"><Ban className="h-4 w-4" /> Suspend</Button></form>
          <form action={deactivateAction}><input type="hidden" name="id" value={agency.id} /><Button variant="outline" size="sm"><PauseCircle className="h-4 w-4" /> Deactivate</Button></form>
          <form action={reactivateAction}><input type="hidden" name="id" value={agency.id} /><Button variant="outline" size="sm"><PlayCircle className="h-4 w-4" /> Reactivate</Button></form>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <InfoCard title="Agency Information" rows={[["Slug", agency.slug], ["Website", agency.websiteUrl || "-"], ["Business email", agency.businessEmail || "-"], ["Phone", agency.businessPhone || agency.ownerPhone], ["WhatsApp", agency.whatsappNumber || "-"], ["GST", agency.gstNumber || "-"], ["PAN", agency.panNumber || "-"], ["Location", [agency.city, agency.state, agency.country].filter(Boolean).join(", ")], ["Trial ends", agency.trialEndsAt ? agency.trialEndsAt.toLocaleDateString("en-IN") : "-"], ["Plan expires", agency.planExpiresAt ? agency.planExpiresAt.toLocaleDateString("en-IN") : "-"]]} />
        <InfoCard title="Owner Details" rows={[["Name", owner?.name || agency.ownerName], ["Email", owner?.email || agency.ownerEmail], ["Mobile", owner?.mobile || agency.ownerPhone], ["User active", owner?.isActive ? "Yes" : "No"]]} />
        <InfoCard title="Subscription" rows={[["Plan", subscription?.planName || "Unassigned"], ["Status", subscription?.status || "-"], ["Monthly", subscription ? `₹${Number(subscription.priceMonthly).toLocaleString("en-IN")}` : "-"], ["Expires", subscription?.expiresAt ? subscription.expiresAt.toLocaleDateString("en-IN") : "-"]]} />
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        <Metric label="Users" value={Number(counts?.usersCount || 0)} />
        <Metric label="Customers" value={Number(counts?.customersCount || 0)} />
        <Metric label="Bookings" value={Number(counts?.bookingsCount || 0)} />
        <Metric label="Revenue" value={`₹${Number(counts?.revenue || 0).toLocaleString("en-IN")}`} />
      </div>
      <AgencyModuleControl agencies={allAgencies.map((item) => ({ id: item.id, name: item.name }))} selectedAgencyId={agency.id} enabledModules={modules} />
      <Card className="rounded-lg">
        <CardHeader className="flex-row items-center justify-between p-4"><CardTitle className="text-base">Recent Activity</CardTitle><Button variant="outline" size="sm"><Bell className="h-4 w-4" /> Notification placeholder</Button></CardHeader>
        <CardContent className="p-4 pt-0">
          {recentActivity.length ? <div className="divide-y rounded-lg border">{recentActivity.map((log) => <div key={log.id} className="p-3 text-sm"><p className="font-medium">{log.action}</p><p className="text-xs text-muted-foreground">{log.entityType} · {log.createdAt.toLocaleString("en-IN")}</p></div>)}</div> : <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No audit activity yet.</div>}
        </CardContent>
      </Card>
    </div>
  );
}

function InfoCard({ title, rows }: { title: string; rows: string[][] }) {
  return <Card className="rounded-lg"><CardHeader className="p-4"><CardTitle className="text-base">{title}</CardTitle></CardHeader><CardContent className="space-y-3 p-4 pt-0">{rows.map(([label, value]) => <div key={label} className="flex justify-between gap-4 text-sm"><span className="text-muted-foreground">{label}</span><span className="text-right font-medium">{value}</span></div>)}</CardContent></Card>;
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <Card className="rounded-lg"><CardContent className="p-4"><p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></CardContent></Card>;
}
