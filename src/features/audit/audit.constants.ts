import { AUDIT_ACTIONS, AUDIT_MODULES, AUDIT_SEVERITIES } from "@/lib/audit";

export { AUDIT_ACTIONS, AUDIT_MODULES, AUDIT_SEVERITIES };

export const AUDIT_EXPORT_FORMATS = ["csv", "xlsx"] as const;
export const AUDIT_RETENTION_DAYS = 365;

export const AUDIT_MODULE_LABELS: Record<string, string> = {
  AUTH: "Auth",
  SUPER_ADMIN: "Super Admin",
  AGENCY: "Agency",
  BILLING: "Billing",
  CUSTOMER: "Customer",
  LEAD: "Lead",
  STAFF: "Staff",
  ROLE: "Role",
  PERMISSION: "Permission",
  DRIVER: "Driver",
  VEHICLE: "Vehicle",
  PACKAGE: "Package",
  ITINERARY: "Itinerary",
  BOOKING: "Booking",
  ASSIGNMENT: "Assignment",
  PAYMENT: "Payment",
  EXPENSE: "Expense",
  CUSTOMIZATION: "Customization",
  WHATSAPP: "WhatsApp",
  REPORT: "Report",
  FASTAG: "FASTag",
  GPS: "GPS",
  NOTIFICATION: "Notification",
  FILE: "File",
  JOB: "Job",
  SYSTEM: "System"
};
