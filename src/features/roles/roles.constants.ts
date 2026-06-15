import { ALL_PERMISSION_KEYS, VIEW_PERMISSION_KEYS, expandPermissionPatterns } from "@/features/permissions/permissions.constants";

export const DEFAULT_ROLE_PERMISSION_KEYS: Record<string, string[]> = {
  Admin: ALL_PERMISSION_KEYS,
  Manager: expandPermissionPatterns([
    "dashboard.view",
    "customer.*",
    "lead.*",
    "booking.*",
    "assignment.*",
    "package.view",
    "itinerary.view",
    "blog.view",
    "gallery.*",
    "driver.view",
    "vehicle.view",
    "expense.view",
    "report.view"
  ]),
  "Sales Staff": expandPermissionPatterns([
    "dashboard.view",
    "customer.view",
    "customer.create",
    "customer.update",
    "lead.view",
    "lead.create",
    "lead.update",
    "lead.convert",
    "package.view",
    "itinerary.view",
    "blog.view",
    "gallery.view",
    "booking.view",
    "booking.create",
    "whatsapp.send",
    "gmail.send"
  ]),
  "Operations Staff": expandPermissionPatterns(["dashboard.view", "booking.view", "booking.update", "booking.assign", "assignment.*", "driver.view", "driver.assign", "vehicle.view", "vehicle.assign", "expense.view"]),
  Accountant: expandPermissionPatterns(["dashboard.view", "booking.view", "payment.*", "expense.view", "expense.approve", "expense.reject", "report.sales", "report.payments", "report.expenses", "report.export"]),
  Driver: [],
  "Read-only User": ["dashboard.view", ...VIEW_PERMISSION_KEYS]
};
