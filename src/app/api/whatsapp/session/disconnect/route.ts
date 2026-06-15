import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { requestWhatsappSessionDisconnect } from "@/features/whatsapp/whatsapp-web-session";

export const runtime = "nodejs";

export async function POST() {
  const tenant = await requireTenant();
  await requirePermission("whatsapp.template");
  const status = await requestWhatsappSessionDisconnect({ agencyId: tenant.agencyId, userId: tenant.userId });
  return NextResponse.json({ ...status, qrImage: null });
}
