import type { packageImages, packages, users } from "@/db/schema";

export type Package = typeof packages.$inferSelect;
export type PackageImage = typeof packageImages.$inferSelect;
export type PackageInsert = typeof packages.$inferInsert;
export type PackageStatus = Package["status"];
export type PackageCategory = Package["category"];

export type PackageContext = {
  agencyId: string;
  userId: string;
  userRole: typeof users.$inferSelect.userRole;
  permissions: string[];
};

export type PackageActionResult<T = unknown> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type PackageFilters = {
  search?: string;
  status?: PackageStatus;
  category?: PackageCategory;
  featured?: "true" | "false";
  priceMin?: number;
  priceMax?: number;
  daysMin?: number;
  daysMax?: number;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
  sortBy?: "createdAt" | "title" | "destination" | "finalPrice" | "days" | "status";
  sortDir?: "asc" | "desc";
};

export type PackageListRow = {
  id: string;
  title: string;
  slug: string;
  destination: string;
  category: PackageCategory;
  duration: string;
  days: number;
  nights: number;
  startingPrice: string;
  finalPrice: string | null;
  discount: string | null;
  bannerImageUrl: string | null;
  status: PackageStatus;
  isFeatured: boolean;
  bookingsCount: number;
  createdAt: Date;
};

export type PackageDetail = Package & {
  images: PackageImage[];
  bookingsCount: number;
  revenue: number;
};
