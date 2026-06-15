import { requireSameAgency } from "@/lib/tenant";

export function assertSameAgency(recordAgencyId: string | null | undefined, tenantAgencyId: string) {
  return requireSameAgency(recordAgencyId, tenantAgencyId);
}
