import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { WhatsAppLoginPanel } from "@/features/whatsapp/components/whatsapp-login-panel";
import { WhatsAppWorkspace } from "@/features/whatsapp/components/whatsapp-workspace";
import { getWhatsappConnection, getWhatsappWorkspace } from "@/features/whatsapp/whatsapp.service";

export default async function WhatsAppPage() {
  const tenant = await requireTenant();
  await requirePermission("whatsapp.view");
  const context = { agencyId: tenant.agencyId, userId: tenant.userId };
  const [connection, workspace] = await Promise.all([
    getWhatsappConnection(context),
    getWhatsappWorkspace(context)
  ]);

  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Communication" title="WhatsApp" description="Manage chats, notifications, templates, packages, and custom itinerary sharing from one WhatsApp workspace." />
      <WhatsAppLoginPanel connection={connection} />
      <WhatsAppWorkspace workspace={workspace} connected={connection?.status === "CONNECTED"} />
    </section>
  );
}
