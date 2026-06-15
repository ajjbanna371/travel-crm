export const LEAD_STATUSES = ["NEW", "CONTACTED", "FOLLOW_UP", "QUOTATION_CREATED", "WON", "LOST"] as const;
export const LEGACY_LEAD_STATUSES = ["PENDING", "QUOTATION_SENT", "SUCCESS", "CONVERTED"] as const;
export const LEAD_SOURCES = ["WEBSITE", "CUSTOMER", "GOOGLE_ADS", "REFERRAL", "WHATSAPP", "INSTAGRAM", "FACEBOOK", "WALK_IN", "PHONE_CALL", "OTHER"] as const;
export const LEAD_PAGE_SIZE = 20;
export const LEAD_STATUS_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  PENDING: "warning",
  QUOTATION_SENT: "info",
  QUOTATION_CREATED: "info",
  SUCCESS: "success",
  NEW: "info",
  CONTACTED: "info",
  FOLLOW_UP: "warning",
  WON: "success",
  CONVERTED: "success",
  LOST: "danger"
};
export const LEAD_SOURCE_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  WEBSITE: "info",
  CUSTOMER: "neutral",
  GOOGLE_ADS: "warning",
  REFERRAL: "info",
  WHATSAPP: "success",
  INSTAGRAM: "danger",
  FACEBOOK: "info",
  WALK_IN: "warning",
  PHONE_CALL: "info",
  OTHER: "neutral"
};
export const LEAD_EXPORT_COLUMNS = ["name", "phone", "whatsapp", "email", "destination", "pickupLocation", "dropLocation", "travelDate", "tripEndDate", "vehicleType", "adults", "children", "persons", "budget", "source", "websitePage", "websiteFormName", "requestedBenefits", "assignedStaff", "status", "followUpDate", "createdAt"] as const;
export function formatLeadEnumLabel(value: string) {
  return value.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}
export function isLeadStatus(value: string | null | undefined): value is (typeof LEAD_STATUSES)[number] {
  return !!value && (LEAD_STATUSES as readonly string[]).includes(value);
}
