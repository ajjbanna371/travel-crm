import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getWhatsappWebSessionStatus } from "@/features/whatsapp/whatsapp-web-session";

export const runtime = "nodejs";

export async function GET() {
  const tenant = await requireTenant();
  await requirePermission("whatsapp.view");
  const status = await getWhatsappWebSessionStatus({ agencyId: tenant.agencyId, userId: tenant.userId });
  return NextResponse.json({ ...status, qrImage: null });
}
