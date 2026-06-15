import { z } from "zod";

const emptyToUndefined = (value: unknown) => value === "" || value === null ? undefined : value;
const optionalString = (max: number) => z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

const stringListSchema = z.array(z.string().trim().min(1).max(500)).default([]);

const tourHighlightSchema = z.object({
  id: z.string().min(1),
  city: z.string().trim().max(180).default(""),
  placesToVisit: z.string().trim().max(2000).default("")
});

const detailedDaySchema = z.object({
  id: z.string().min(1),
  dayNumber: z.number().int().positive().max(120),
  label: z.string().trim().max(40).default(""),
  title: z.string().trim().max(220).default(""),
  descriptionHtml: optionalString(12000).default(""),
  images: z.array(z.string().trim().min(1).max(8000000)).max(12).default([])
});

const detailedItinerarySchema = z.object({
  heading: z.string().trim().max(220).default("Detailed Itinerary for Rajasthan Forts and Palaces Tour"),
  bannerImage: optionalString(8000000).default(""),
  days: z.array(detailedDaySchema).max(120).default([])
});

const hotelRowSchema = z.object({
  id: z.string().min(1),
  city: z.string().trim().max(180).default(""),
  basic3Star: z.string().trim().max(220).default(""),
  threeStar: z.string().trim().max(220).default(""),
  basic4Star: z.string().trim().max(220).default(""),
  fourStar: z.string().trim().max(220).default("")
});

const hotelsOfferedSchema = z.object({
  heading: z.string().trim().max(180).default("Hotels Offered"),
  rows: z.array(hotelRowSchema).max(200).default([])
});

const contentSectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().max(180).default("Custom Addon"),
  contentHtml: optionalString(20000).default("")
});

const tourHighlightsInputSchema = z.preprocess((value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}, z.array(tourHighlightSchema).default([]));

const detailedItineraryInputSchema = z.preprocess((value) => {
  if (typeof value === "object" && value !== null) return value;
  if (typeof value === "string" && value.trim()) {
    try {
      return JSON.parse(value);
    } catch {
      return undefined;
    }
  }
  return undefined;
}, detailedItinerarySchema.default({ heading: "Detailed Itinerary for Rajasthan Forts and Palaces Tour", bannerImage: "", days: [] }));

const hotelsOfferedInputSchema = z.preprocess((value) => {
  if (typeof value === "object" && value !== null) return value;
  if (typeof value === "string" && value.trim()) {
    try {
      return JSON.parse(value);
    } catch {
      return undefined;
    }
  }
  return undefined;
}, hotelsOfferedSchema.default({ heading: "Hotels Offered", rows: [] }));

const contentSectionsInputSchema = z.preprocess((value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}, z.array(contentSectionSchema).max(40).default([]));

const activitySchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(180),
  type: optionalString(100),
  startTime: optionalString(20),
  endTime: optionalString(20),
  location: optionalString(180),
  description: optionalString(2000),
  price: optionalString(80),
  isIncluded: z.boolean().default(true),
  imageUrl: optionalString(500)
});

const daySchema = z.object({
  id: z.string().min(1),
  dayNumber: z.number().int().positive().max(90),
  title: z.string().trim().min(1).max(180),
  date: optionalString(30),
  city: optionalString(120),
  location: optionalString(180),
  summary: optionalString(3000),
  images: z.array(z.string().trim().min(1).max(500)).default([]),
  activities: z.array(activitySchema).default([]),
  stay: z.object({
    hotelName: optionalString(180),
    roomType: optionalString(120),
    checkInTime: optionalString(20),
    checkOutTime: optionalString(20),
    notes: optionalString(1500),
    images: z.array(z.string().trim().min(1).max(500)).default([])
  }),
  meals: z.object({
    breakfast: z.boolean().default(false),
    lunch: z.boolean().default(false),
    dinner: z.boolean().default(false),
    notes: optionalString(1500)
  }),
  transport: z.object({
    pickup: optionalString(180),
    drop: optionalString(180),
    vehicle: optionalString(120),
    distance: optionalString(80),
    duration: optionalString(80)
  }),
  notes: optionalString(2000)
});

export const customItineraryDataSchema = z.object({
  overview: optionalString(4000),
  tourHighlights: z.array(tourHighlightSchema).default([]),
  detailedItinerary: detailedItinerarySchema.default({ heading: "Detailed Itinerary for Rajasthan Forts and Palaces Tour", bannerImage: "", days: [] }),
  hotelsOffered: hotelsOfferedSchema.default({ heading: "Hotels Offered", rows: [] }),
  contentSections: z.array(contentSectionSchema).max(40).default([]),
  inclusions: stringListSchema,
  exclusions: stringListSchema,
  terms: stringListSchema,
  days: z.array(daySchema).max(90).default([])
});

export const createCustomItinerarySchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: optionalString(180),
  category: optionalString(120),
  metaTitle: optionalString(180),
  metaDescription: optionalString(500),
  coverImageUrl: optionalString(8000000),
  duration: optionalString(120),
  destinationCovered: optionalString(3000),
  tourHighlights: tourHighlightsInputSchema,
  detailedItinerary: detailedItineraryInputSchema,
  hotelsOffered: hotelsOfferedInputSchema,
  contentSections: contentSectionsInputSchema
});

export const updateCustomItinerarySchema = createCustomItinerarySchema.extend({
  id: z.string().uuid(),
  status: z.enum(["DRAFT", "READY", "SENT", "CONFIRMED", "ARCHIVED"]),
  data: customItineraryDataSchema
});

export const deleteCustomItinerarySchema = z.object({ id: z.string().uuid() });
export const customItineraryPdfSchema = z.object({ id: z.string().uuid() });
export const uploadCustomItineraryImageSchema = z.object({ itineraryId: z.string().uuid(), dayId: z.string().min(1).optional(), scope: z.enum(["cover", "day", "stay", "activity"]).default("day") });

export type CreateCustomItineraryInput = z.infer<typeof createCustomItinerarySchema>;
export type UpdateCustomItineraryInput = z.infer<typeof updateCustomItinerarySchema>;
