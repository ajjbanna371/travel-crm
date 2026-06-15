export const CUSTOMER_TYPES = ["INDIVIDUAL", "FAMILY", "CORPORATE", "GROUP"] as const;
export const CUSTOMER_PARTNER_TYPES = ["TRAVEL_PARTNER", "AGENCY_OWNER", "BROKER", "MILEAGE_PARTNER", "CORPORATE_CONTACT", "OTHER"] as const;
export const CUSTOMER_COMMUNICATIONS = ["WHATSAPP", "EMAIL", "BOTH", "PHONE", "OTHER"] as const;
export const CUSTOMER_STATUSES = ["NEW", "INTERESTED", "FOLLOW_UP", "CONVERTED", "LOST", "INACTIVE"] as const;
export const LEAD_SOURCES = ["WEBSITE", "CUSTOMER", "GOOGLE_ADS", "REFERRAL", "WHATSAPP", "INSTAGRAM", "FACEBOOK", "WALK_IN", "PHONE_CALL", "OTHER"] as const;

export const CUSTOMER_STATUS_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  NEW: "info",
  INTERESTED: "info",
  FOLLOW_UP: "warning",
  CONVERTED: "success",
  LOST: "danger",
  INACTIVE: "neutral"
};

export const CUSTOMER_TYPE_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  INDIVIDUAL: "info",
  FAMILY: "success",
  CORPORATE: "info",
  GROUP: "warning"
};

export const CUSTOMER_PARTNER_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  TRAVEL_PARTNER: "success",
  AGENCY_OWNER: "info",
  BROKER: "warning",
  MILEAGE_PARTNER: "info",
  CORPORATE_CONTACT: "neutral",
  OTHER: "neutral"
};

export const CUSTOMER_PAGE_SIZE = 20;
export const CUSTOMER_EXPORT_COLUMNS = ["name", "mobile", "whatsapp", "email", "businessName", "partnerType", "preferredCommunication", "preferredVehicleType", "city", "state", "country", "customerType", "leadSource", "status", "createdAt"] as const;
export const CUSTOMER_DOCUMENT_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png", "image/webp"];
export const CUSTOMER_DOCUMENT_MAX_SIZE = 5 * 1024 * 1024;
export function formatCustomerEnumLabel(value: string) {
  return value.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}
