import Link from "next/link";
import { Bell, BellOff, CheckCircle2, Clock3, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { MarkAllNotificationsReadButton, MarkNotificationReadButton } from "@/features/notifications/components/notification-actions";
import { listAgencyNotifications } from "@/features/notifications/notifications.service";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";

const PAGE_SIZE = 25;

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const tenant = await requireTenant();
  await requirePermission("notification.view");
  const params = await searchParams;
  const status = params.status === "unread" ? "unread" : params.status === "read" ? "read" : "all";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const result = await listAgencyNotifications(context, { status, page, pageSize: PAGE_SIZE });
  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
  const from = result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const to = Math.min(result.total, result.page * result.pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Inbox" title="Notifications" description="Track alerts, reminders, assignment updates, and system messages in one place." />
        <div className="flex flex-wrap gap-2">
          <Link href="/agency/activity" className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Clock3 className="h-4 w-4" />
            Activity
          </Link>
          <MarkAllNotificationsReadButton unreadCount={result.unread} />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Metric label="Total" value={result.total} icon={Bell} />
        <Metric label="Unread" value={result.unread} icon={BellOff} tone="warning" />
        <Metric label="Read" value={Math.max(result.total - result.unread, 0)} icon={CheckCircle2} tone="success" />
      </div>

      <form className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-4 xl:grid-cols-8">
        <input type="hidden" name="page" value="1" />
        <Select name="status" defaultValue={status} className="md:col-span-2 xl:col-span-2">
          <option value="all">All notifications</option>
          <option value="unread">Unread only</option>
          <option value="read">Read only</option>
        </Select>
        <div className="flex gap-2 md:col-span-2 xl:col-span-6">
          <Button type="submit">Apply filters</Button>
          <Link href="/agency/notifications" className={buttonVariants({ variant: "outline" })}>
            Reset
          </Link>
        </div>
      </form>

      <Card className="rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between gap-3 p-4">
          <CardTitle className="text-base">Inbox</CardTitle>
          <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
            {from}-{to} of {result.total}
          </p>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {result.rows.length ? (
            <div className="grid gap-3">
              {result.rows.map((notification) => {
                const href = notificationHref(notification.metadata);
                const unread = !notification.isRead;

                return (
                  <div key={notification.id} className={`rounded-xl border p-4 ${unread ? "border-primary/30 bg-primary/5" : ""}`}>
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-base font-semibold">{notification.title}</p>
                          <TypeBadge type={notification.type} />
                          {unread ? <StatusBadge tone="warning">Unread</StatusBadge> : <StatusBadge tone="success">Read</StatusBadge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{notification.message}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                          <span>{notification.userId ? "Direct notification" : "Agency-wide notification"}</span>
                          <span>{formatDateTime(notification.createdAt)}</span>
                          {notification.readAt ? <span>Read {formatDateTime(notification.readAt)}</span> : null}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2">
                        {href ? (
                          <Link href={href} className={buttonVariants({ variant: "outline", size: "sm" })}>
                            <ExternalLink className="h-4 w-4" />
                            Open
                          </Link>
                        ) : null}
                        <MarkNotificationReadButton notificationId={notification.id} isRead={notification.isRead} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              No notifications found for the selected filter.
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between rounded-2xl border bg-card p-4 text-sm">
        <p className="text-muted-foreground">
          Page {result.page} of {totalPages}
        </p>
        <div className="flex gap-2">
          <PaginationLink page={result.page - 1} status={status} disabled={result.page <= 1} label="Previous" />
          <PaginationLink page={result.page + 1} status={status} disabled={result.page >= totalPages} label="Next" />
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, icon: Icon, tone = "neutral" }: { label: string; value: number; icon: React.ComponentType<{ className?: string }>; tone?: "neutral" | "success" | "warning" | "info" | "danger" }) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
          <StatusBadge tone={tone}>
            <Icon className="h-3 w-3" />
          </StatusBadge>
        </div>
        <p className="mt-3 text-2xl font-semibold">{value.toLocaleString("en-IN")}</p>
      </CardContent>
    </Card>
  );
}

function TypeBadge({ type }: { type: "INFO" | "SUCCESS" | "WARNING" | "ERROR" }) {
  const tone = type === "SUCCESS" ? "success" : type === "WARNING" ? "warning" : type === "ERROR" ? "danger" : "info";
  return <StatusBadge tone={tone}>{type}</StatusBadge>;
}

function PaginationLink({ page, status, disabled, label }: { page: number; status: "all" | "read" | "unread"; disabled: boolean; label: string }) {
  const href = buildHref(page, status);
  return (
    <Link aria-disabled={disabled} tabIndex={disabled ? -1 : undefined} href={disabled ? "#" : href} className={buttonVariants({ variant: "outline", size: "sm", className: disabled ? "pointer-events-none opacity-50" : "" })}>
      {label}
    </Link>
  );
}

function buildHref(page: number, status: "all" | "read" | "unread") {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/agency/notifications?${query}` : "/agency/notifications";
}

function notificationHref(metadata: Record<string, unknown> | null | undefined) {
  if (!metadata || typeof metadata !== "object") return null;
  if (typeof metadata.href === "string" && metadata.href) return metadata.href;
  const bookingId = stringMeta(metadata, "bookingId");
  if (bookingId) return `/agency/bookings/${bookingId}`;
  const leadId = stringMeta(metadata, "leadId");
  if (leadId) return `/agency/leads/${leadId}`;
  const customizationId = stringMeta(metadata, "customizationId");
  if (customizationId) return `/agency/custom-itineraries/${customizationId}`;
  const packageId = stringMeta(metadata, "packageId");
  if (packageId) return `/agency/packages/${packageId}`;
  const expenseId = stringMeta(metadata, "expenseId");
  if (expenseId) return `/agency/expenses?expense=${expenseId}`;
  return null;
}

function stringMeta(metadata: Record<string, unknown>, key: string) {
  const value = metadata[key];
  return typeof value === "string" ? value : null;
}

function formatDateTime(date: Date) {
  return date.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
