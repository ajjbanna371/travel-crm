import { PageHeader } from "@/components/layout/page-header";
import { GmailWorkspace } from "@/features/gmail/components/gmail-workspace";
import { getGmailWorkspace } from "@/features/gmail/gmail.service";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";

export default async function GmailPage() {
  const tenant = await requireTenant();
  await requirePermission("gmail.view");
  const workspace = await getGmailWorkspace({ agencyId: tenant.agencyId, userId: tenant.userId });

  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Communication" title="Gmail" description="Connect Gmail SMTP, send customer emails, manage templates, and review delivery logs." />
      <GmailWorkspace workspace={workspace} />
    </section>
  );
}
