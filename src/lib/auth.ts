import type { AuthRole } from "@/features/auth/auth.types";

export function getDashboardPathByRole(userRole: AuthRole) {
  switch (userRole) {
    case "SUPER_ADMIN":
      return "/super-admin/dashboard";
    case "AGENCY_ADMIN":
    case "STAFF":
      return "/agency/dashboard";
    case "DRIVER":
      return "/driver/dashboard";
    case "CUSTOMER":
    default:
      return "/";
  }
}
