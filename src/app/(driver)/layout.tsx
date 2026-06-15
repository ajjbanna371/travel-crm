import { AgencyBlockedState } from "@/components/layout/agency-blocked-state";
import { AgencyStatusError } from "@/lib/agency-status";
import { requireRole } from "@/lib/route-guards";
import { getTenantContext } from "@/lib/tenant";

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  try {
    await requireRole(["DRIVER"]);
    await getTenantContext();
  } catch (error) {
    if (error instanceof AgencyStatusError) {
      return <AgencyBlockedState status={error.status} message={error.message} />;
    }
    throw error;
  }

  return <main className="min-h-screen bg-background p-4 sm:p-6">{children}</main>;
}
