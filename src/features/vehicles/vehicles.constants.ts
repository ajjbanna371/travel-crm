export const VEHICLE_TYPES = ["SEDAN", "SUV", "TEMPO_TRAVELLER", "BUS", "LUXURY_CAR", "BIKE", "OTHER"] as const;
export const FUEL_TYPES = ["PETROL", "DIESEL", "CNG", "ELECTRIC", "HYBRID", "OTHER"] as const;
export const VEHICLE_STATUSES = ["AVAILABLE", "ASSIGNED", "MAINTENANCE", "INACTIVE"] as const;
export const VEHICLE_DOC_TYPES = ["insurance", "pollution", "fitness", "permit", "registration", "other"] as const;
export const DOCUMENT_MIME_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png", "image/webp"];
export const DOCUMENT_MAX_SIZE = 5 * 1024 * 1024;
export const VEHICLE_STATUS_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = { AVAILABLE: "success", ASSIGNED: "info", MAINTENANCE: "warning", INACTIVE: "neutral" };
export function expiryState(date?: Date | null) { if (!date) return "Missing"; const now = new Date(); const soon = new Date(); soon.setDate(now.getDate() + 30); if (date < now) return "Expired"; if (date <= soon) return "Expiring Soon"; return "Valid"; }
