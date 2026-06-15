import type {
  itineraryTemplates,
  packageDayActivities,
  packageDays,
  packageFoods,
  packageNotes,
  packageStays,
  packageTransports,
  packages,
  users,
  vehicleCategories
} from "@/db/schema";

export type ItineraryContext = {
  agencyId: string;
  userId: string;
  userRole: typeof users.$inferSelect.userRole;
  permissions: string[];
};

export type ItineraryPackage = typeof packages.$inferSelect;
export type PackageDay = typeof packageDays.$inferSelect;
export type Activity = typeof packageDayActivities.$inferSelect;
type OnePerDayBase = { id: string; agencyId: string; packageDayId: string; createdAt: Date; updatedAt: Date };
export type Stay = typeof packageStays.$inferSelect & OnePerDayBase;
export type Food = typeof packageFoods.$inferSelect & OnePerDayBase;
export type Transport = typeof packageTransports.$inferSelect & OnePerDayBase;
export type Notes = typeof packageNotes.$inferSelect & OnePerDayBase;
export type ItineraryTemplate = typeof itineraryTemplates.$inferSelect;
export type VehicleCategoryOption = Pick<typeof vehicleCategories.$inferSelect, "id" | "name" | "vehicleType" | "seatingCapacity">;

export type ItineraryDayDetail = PackageDay & {
  activities: Activity[];
  stay: Stay | null;
  food: Food | null;
  transport: (Transport & { vehicleCategoryName?: string | null }) | null;
  notes: Notes | null;
};

export type PackageItinerary = {
  package: ItineraryPackage;
  days: ItineraryDayDetail[];
};

export type ItinerarySummary = {
  totalDays: number;
  activitiesCount: number;
  hotelNightsCount: number;
  citiesCovered: string[];
  optionalActivitiesTotal: number;
  warnings: string[];
};

export type ItineraryActionResult<T = unknown> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  fieldErrors?: Record<string, string[] | undefined>;
};
