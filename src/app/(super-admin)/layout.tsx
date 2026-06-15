import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/lib/route-guards";

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["SUPER_ADMIN"]);
  return <DashboardShell variant="super-admin">{children}</DashboardShell>;
}
