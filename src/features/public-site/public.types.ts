import type { agencies, packageDayActivities, packageDays, packageFoods, packageImages, packageNotes, packageStays, packageTransports, packages } from "@/db/schema";

export type PublicAgencyContext = {
  agencyId: string;
  agencySlug: string;
  agencyName: string;
  logoUrl: string | null;
  whatsappNumber: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  address: string | null;
  branding: {
    heroTitle: string;
    heroSubtitle: string;
    heroImageUrl: string;
    seoTitle: string;
    seoDescription: string;
    aboutContent: string;
    showBlogsPage: boolean;
    showGalleryPage: boolean;
    testimonials: Array<{ name: string; rating: number; text: string }>;
  };
};

export type PublicPackage = typeof packages.$inferSelect & {
  imageUrl: string | null;
  gallery: Array<typeof packageImages.$inferSelect>;
};

export type PublicItineraryDay = typeof packageDays.$inferSelect & {
  activities: Array<typeof packageDayActivities.$inferSelect>;
  stay: (typeof packageStays.$inferSelect & { id?: string; packageDayId?: string }) | null;
  food: (typeof packageFoods.$inferSelect & { id?: string; packageDayId?: string }) | null;
  transport: (typeof packageTransports.$inferSelect & { id?: string; packageDayId?: string }) | null;
  notes: (Omit<typeof packageNotes.$inferSelect, "internalAdminNotes"> & { internalAdminNotes?: never }) | null;
};

export type PublicActionResult<T = unknown> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  fieldErrors?: Record<string, string[] | undefined>;
};
