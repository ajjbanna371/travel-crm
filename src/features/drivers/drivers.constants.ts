export const DRIVER_STATUSES = ["AVAILABLE", "ON_TRIP", "ON_LEAVE", "INACTIVE"] as const;
export const DRIVER_DOC_TYPES = ["license", "id_proof", "other"] as const;
export const DOCUMENT_MIME_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png", "image/webp"];
export const DOCUMENT_MAX_SIZE = 5 * 1024 * 1024;
export const DRIVER_STATUS_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = { AVAILABLE: "success", ON_TRIP: "info", ON_LEAVE: "warning", INACTIVE: "neutral" };
