import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { requestWhatsappSessionStart } from "@/features/whatsapp/whatsapp-web-session";

export const runtime = "nodejs";

export async function POST() {
  const tenant = await requireTenant();
  await requirePermission("whatsapp.template");
  const started = await requestWhatsappSessionStart({ agencyId: tenant.agencyId, userId: tenant.userId });
  return NextResponse.json({ ...started, qrImage: null });
}
