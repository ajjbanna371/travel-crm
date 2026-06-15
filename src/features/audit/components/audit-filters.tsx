import type { AuditListFilters } from "../audit.types";

export function AuditFilters({ actionLabel = "Filter", defaults = {} }: { actionLabel?: string; defaults?: Partial<AuditListFilters> }) {
  return (
    <form method="get" className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-2 xl:grid-cols-4">
      <input name="search" defaultValue={defaults.search} placeholder="Search" className="h-10 rounded-md border bg-background px-3 text-sm" />
      <input name="module" defaultValue={defaults.module} placeholder="Module" className="h-10 rounded-md border bg-background px-3 text-sm" />
      <input name="action" defaultValue={defaults.action} placeholder="Action" className="h-10 rounded-md border bg-background px-3 text-sm" />
      <input name="entityType" defaultValue={defaults.entityType} placeholder="Entity type" className="h-10 rounded-md border bg-background px-3 text-sm" />
      <input name="userId" defaultValue={defaults.userId} placeholder="User ID" className="h-10 rounded-md border bg-background px-3 text-sm" />
      <input name="severity" defaultValue={defaults.severity} placeholder="Severity" className="h-10 rounded-md border bg-background px-3 text-sm" />
      <input name="from" defaultValue={defaults.from ? new Date(defaults.from).toISOString().slice(0, 10) : ""} type="date" className="h-10 rounded-md border bg-background px-3 text-sm" />
      <input name="to" defaultValue={defaults.to ? new Date(defaults.to).toISOString().slice(0, 10) : ""} type="date" className="h-10 rounded-md border bg-background px-3 text-sm" />
      <div className="md:col-span-2 xl:col-span-4">
        <button type="submit" className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">
          {actionLabel}
        </button>
      </div>
    </form>
  );
}
