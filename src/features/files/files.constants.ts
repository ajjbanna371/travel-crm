export const FILE_VISIBILITIES = ["PUBLIC", "PRIVATE"] as const;
export const FILE_ASSET_TYPES = [
  "PACKAGE_IMAGE",
  "PACKAGE_BANNER",
  "CUSTOMER_DOCUMENT",
  "DRIVER_DOCUMENT",
  "VEHICLE_DOCUMENT",
  "EXPENSE_PROOF",
  "ITINERARY_PDF",
  "AGENCY_LOGO",
  "STAFF_AVATAR",
  "DRIVER_AVATAR",
  "PUBLIC_SITE_IMAGE",
  "WHATSAPP_DOCUMENT",
  "REPORT_EXPORT",
  "OTHER"
] as const;

export const FILE_PERMISSION_MAP = {
  PACKAGE_IMAGE: "package.update",
  PACKAGE_BANNER: "package.update",
  CUSTOMER_DOCUMENT: "customer.update",
  DRIVER_DOCUMENT: "driver.documents",
  VEHICLE_DOCUMENT: "vehicle.documents",
  EXPENSE_PROOF: "expense.update",
  ITINERARY_PDF: "itinerary.pdf",
  AGENCY_LOGO: "settings.branding",
  STAFF_AVATAR: "settings.view",
  DRIVER_AVATAR: "driver.update",
  PUBLIC_SITE_IMAGE: "landing.update",
  WHATSAPP_DOCUMENT: "whatsapp.send",
  REPORT_EXPORT: "report.export",
  OTHER: "settings.view"
} as const satisfies Record<(typeof FILE_ASSET_TYPES)[number], string>;

export const FILE_UPLOAD_CONFIG = {
  PACKAGE_IMAGE: { allowedTypes: ["image/jpeg", "image/png", "image/webp"], maxSize: 5 * 1024 * 1024, visibility: "PUBLIC" },
  PACKAGE_BANNER: { allowedTypes: ["image/jpeg", "image/png", "image/webp"], maxSize: 5 * 1024 * 1024, visibility: "PUBLIC" },
  PUBLIC_SITE_IMAGE: { allowedTypes: ["image/jpeg", "image/png", "image/webp"], maxSize: 5 * 1024 * 1024, visibility: "PUBLIC" },
  CUSTOMER_DOCUMENT: { allowedTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp"], maxSize: 5 * 1024 * 1024, visibility: "PRIVATE" },
  DRIVER_DOCUMENT: { allowedTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp"], maxSize: 5 * 1024 * 1024, visibility: "PRIVATE" },
  VEHICLE_DOCUMENT: { allowedTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp"], maxSize: 5 * 1024 * 1024, visibility: "PRIVATE" },
  EXPENSE_PROOF: { allowedTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp"], maxSize: 5 * 1024 * 1024, visibility: "PRIVATE" },
  ITINERARY_PDF: { allowedTypes: ["application/pdf"], maxSize: 20 * 1024 * 1024, visibility: "PRIVATE" },
  AGENCY_LOGO: { allowedTypes: ["image/jpeg", "image/png", "image/webp"], maxSize: 3 * 1024 * 1024, visibility: "PUBLIC" },
  STAFF_AVATAR: { allowedTypes: ["image/jpeg", "image/png", "image/webp"], maxSize: 3 * 1024 * 1024, visibility: "PRIVATE" },
  DRIVER_AVATAR: { allowedTypes: ["image/jpeg", "image/png", "image/webp"], maxSize: 3 * 1024 * 1024, visibility: "PRIVATE" },
  WHATSAPP_DOCUMENT: { allowedTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp"], maxSize: 20 * 1024 * 1024, visibility: "PRIVATE" },
  REPORT_EXPORT: {
    allowedTypes: ["text/csv", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
    maxSize: 20 * 1024 * 1024,
    visibility: "PRIVATE"
  },
  OTHER: { allowedTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp", "text/csv"], maxSize: 20 * 1024 * 1024, visibility: "PRIVATE" }
} as const;

export const ALLOWED_EXECUTABLE_MIME_TYPES = ["application/x-msdownload", "application/x-msdos-program", "application/x-sh"] as const;

