export const PACKAGE_CATEGORIES = ["HONEYMOON", "FAMILY", "ADVENTURE", "RELIGIOUS", "CORPORATE", "WEEKEND", "CUSTOM"] as const;
export const PACKAGE_STATUSES = ["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"] as const;

export const PACKAGE_PAGE_SIZE = 10;

export const PACKAGE_EXPORT_COLUMNS = [
  "title",
  "slug",
  "destination",
  "category",
  "duration",
  "days",
  "nights",
  "startingPrice",
  "finalPrice",
  "discount",
  "status",
  "isFeatured",
  "createdAt"
] as const;

export const PACKAGE_STATUS_LABELS = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  UNPUBLISHED: "Unpublished",
  ARCHIVED: "Archived"
} as const;

export const PACKAGE_CATEGORY_LABELS = {
  HONEYMOON: "Honeymoon",
  FAMILY: "Family",
  ADVENTURE: "Adventure",
  RELIGIOUS: "Religious",
  CORPORATE: "Corporate",
  WEEKEND: "Weekend",
  CUSTOM: "Custom"
} as const;

export const PACKAGE_AUDIT_EVENTS = {
  CREATED: "PACKAGE_CREATED",
  UPDATED: "PACKAGE_UPDATED",
  DELETED: "PACKAGE_DELETED",
  PUBLISHED: "PACKAGE_PUBLISHED",
  UNPUBLISHED: "PACKAGE_UNPUBLISHED",
  ARCHIVED: "PACKAGE_ARCHIVED",
  BANNER_UPLOADED: "PACKAGE_BANNER_UPLOADED",
  GALLERY_IMAGE_UPLOADED: "PACKAGE_GALLERY_IMAGE_UPLOADED",
  GALLERY_IMAGE_DELETED: "PACKAGE_GALLERY_IMAGE_DELETED",
  GALLERY_REORDERED: "PACKAGE_GALLERY_REORDERED",
  EXPORTED: "PACKAGE_EXPORTED"
} as const;

export const PACKAGE_IMAGE_LIMITS = {
  maxSize: 5 * 1024 * 1024,
  allowedTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"]
} as const;
