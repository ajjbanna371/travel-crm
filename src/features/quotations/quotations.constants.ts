export const QUOTATION_STATUSES = ["DRAFT", "SENT", "REVISED", "ACCEPTED", "REJECTED", "EXPIRED"] as const;

export const QUOTATION_STATUS_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  DRAFT: "neutral",
  SENT: "info",
  REVISED: "warning",
  ACCEPTED: "success",
  REJECTED: "danger",
  EXPIRED: "danger"
};

export function formatQuotationStatus(value: string) {
  return value.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}
