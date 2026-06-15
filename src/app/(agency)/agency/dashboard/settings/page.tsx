import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";

export default function AgencyDashboardSettingsPage() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Agency dashboard" title="Workspace settings" description="Jump to roles, permissions, files, jobs, and audit logs." />
      <div className="rounded-xl border bg-card p-6">
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/agency/settings/roles" className={buttonVariants({ variant: "outline" })}>Roles</Link>
          <Link href="/agency/settings/permissions" className={buttonVariants({ variant: "outline" })}>Permissions</Link>
          <Link href="/agency/files" className={buttonVariants({ variant: "outline" })}>Files</Link>
          <Link href="/agency/settings/jobs" className={buttonVariants({ variant: "outline" })}>Jobs</Link>
          <Link href="/agency/audit-logs" className={buttonVariants({ variant: "outline" })}>Audit logs</Link>
        </div>
      </div>
    </section>
  );
}
