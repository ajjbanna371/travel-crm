import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getCustomItinerary } from "@/features/custom-itinerary/custom-itinerary.service";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("itinerary.view");
  const { id } = await params;
  const itinerary = await getCustomItinerary({ agencyId: tenant.agencyId, userId: tenant.userId }, id);
  if (!itinerary) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ itinerary });
}
