import type { customItineraries } from "@/db/schema";

export type CustomItineraryStatus = "DRAFT" | "READY" | "SENT" | "CONFIRMED" | "ARCHIVED";

export type CustomItineraryContext = {
  agencyId: string;
  userId: string;
};

export type CustomItineraryActivity = {
  id: string;
  title: string;
  type?: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  description?: string;
  price?: string;
  isIncluded: boolean;
  imageUrl?: string;
};

export type CustomItineraryDay = {
  id: string;
  dayNumber: number;
  title: string;
  date?: string;
  city?: string;
  location?: string;
  summary?: string;
  images: string[];
  activities: CustomItineraryActivity[];
  stay: {
    hotelName?: string;
    roomType?: string;
    checkInTime?: string;
    checkOutTime?: string;
    notes?: string;
    images: string[];
  };
  meals: {
    breakfast: boolean;
    lunch: boolean;
    dinner: boolean;
    notes?: string;
  };
  transport: {
    pickup?: string;
    drop?: string;
    vehicle?: string;
    distance?: string;
    duration?: string;
  };
  notes?: string;
};

export type CustomItineraryHighlight = {
  id: string;
  city: string;
  placesToVisit: string;
};

export type CustomItineraryDetailedDay = {
  id: string;
  dayNumber: number;
  label: string;
  title: string;
  descriptionHtml: string;
  images: string[];
};

export type CustomItineraryDetailedSection = {
  heading: string;
  bannerImage: string;
  days: CustomItineraryDetailedDay[];
};

export type CustomItineraryHotelRow = {
  id: string;
  city: string;
  basic3Star: string;
  threeStar: string;
  basic4Star: string;
  fourStar: string;
};

export type CustomItineraryHotelsSection = {
  heading: string;
  rows: CustomItineraryHotelRow[];
};

export type CustomItineraryContentSection = {
  id: string;
  title: string;
  contentHtml: string;
};

export type CustomItineraryData = {
  overview?: string;
  tourHighlights: CustomItineraryHighlight[];
  detailedItinerary: CustomItineraryDetailedSection;
  hotelsOffered: CustomItineraryHotelsSection;
  contentSections: CustomItineraryContentSection[];
  inclusions: string[];
  exclusions: string[];
  terms: string[];
  days: CustomItineraryDay[];
};

export type CustomItinerary = typeof customItineraries.$inferSelect & {
  data: CustomItineraryData;
};

export type SimilarCustomItinerary = Pick<
  typeof customItineraries.$inferSelect,
  "id" | "title" | "coverImageUrl" | "createdAt" | "updatedAt"
>;

export type CustomItineraryActionResult<T = unknown> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  fieldErrors?: Record<string, string[] | undefined>;
};
