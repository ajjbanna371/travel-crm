import type { bookingCustomizations, customizationActivities, packageAddons, users } from "@/db/schema";

export type Customization = typeof bookingCustomizations.$inferSelect;
export type CustomizationActivity = typeof customizationActivities.$inferSelect;
export type PackageAddon = typeof packageAddons.$inferSelect;
export type CustomizationStatus = Customization["status"];

export type CustomizationContext = {
  agencyId: string;
  userId: string;
  userRole: typeof users.$inferSelect.userRole;
  permissions: string[];
};

export type CustomizationActionResult<T = unknown> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type CustomizationFilters = {
  search?: string;
  status?: CustomizationStatus;
  requestType?: string;
  pendingOnly?: boolean;
  travelFrom?: string;
  travelTo?: string;
  createdFrom?: string;
  createdTo?: string;
  page?: number;
  pageSize?: number;
};

export type CustomizationListRow = {
  id: string;
  customerName: string;
  customerMobile: string;
  bookingId: string;
  bookingNumber: string;
  packageTitle: string | null;
  requestType: string;
  requestDetails: Record<string, unknown>;
  priceChange: string | null;
  status: CustomizationStatus;
  travelDate: Date;
  createdAt: Date;
};
