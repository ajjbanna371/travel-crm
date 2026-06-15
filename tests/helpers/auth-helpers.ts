import { hashPassword, verifyPassword } from "@/lib/password";
import { getDashboardPathByRole } from "@/lib/auth";

export async function buildPasswordPair(password = "TravelCRM@123") {
  const hash = await hashPassword(password);
  const valid = await verifyPassword(password, hash);
  return { hash, valid };
}

export function getRoleRedirect(userRole: "SUPER_ADMIN" | "AGENCY_ADMIN" | "STAFF" | "DRIVER" | "CUSTOMER") {
  return getDashboardPathByRole(userRole);
}
