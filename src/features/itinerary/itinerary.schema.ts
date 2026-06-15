import { z } from "zod";
import { ITINERARY_MAX_DAYS } from "./itinerary.constants";

const emptyToUndefined = (value: unknown) => value === "" || value === null ? undefined : value;
const optionalString = (max: number) => z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());
const jsonStringArray = z.preprocess((value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
    return value.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
  }
  return [];
}, z.array(z.string().trim().min(1)).default([]));
const boolField = z.preprocess((value) => value === "true" || value === true || value === "on", z.boolean());
const optionalMoney = z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional());

export const addPackageDaySchema = z.object({
  packageId: z.string().uuid(),
  title: z.string().trim().min(2).max(180).optional(),
  city: optionalString(120),
  location: optionalString(180),
  route: optionalString(500),
  startTime: optionalString(20),
  endTime: optionalString(20),
  description: optionalString(3000),
  images: jsonStringArray,
  videos: jsonStringArray
});

export const updatePackageDaySchema = addPackageDaySchema.omit({ packageId: true }).partial().extend({
  dayId: z.string().uuid(),
  dayNumber: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().max(ITINERARY_MAX_DAYS).optional()),
  sortOrder: z.preprocess(emptyToUndefined, z.coerce.number().int().min(0).optional())
});

export const deletePackageDaySchema = z.object({ dayId: z.string().uuid(), packageId: z.string().uuid() });
export const duplicatePackageDaySchema = z.object({ dayId: z.string().uuid(), packageId: z.string().uuid() });
export const reorderPackageDaysSchema = z.object({
  packageId: z.string().uuid(),
  orderedDayIds: z.preprocess((value) => typeof value === "string" ? JSON.parse(value) : value, z.array(z.string().uuid()).min(1))
});

export const activitySchema = z.object({
  dayId: z.string().uuid().optional(),
  activityId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(180),
  type: optionalString(100),
  startTime: optionalString(20),
  endTime: optionalString(20),
  location: optionalString(180),
  price: optionalMoney,
  description: optionalString(2000),
  isIncluded: boolField.default(true),
  imageUrl: optionalString(500),
  sortOrder: z.preprocess(emptyToUndefined, z.coerce.number().int().min(0).optional())
});

export const deleteActivitySchema = z.object({ activityId: z.string().uuid(), packageId: z.string().uuid() });
export const reorderActivitiesSchema = z.object({
  dayId: z.string().uuid(),
  packageId: z.string().uuid(),
  orderedActivityIds: z.preprocess((value) => typeof value === "string" ? JSON.parse(value) : value, z.array(z.string().uuid()).min(1))
});

export const staySchema = z.object({
  dayId: z.string().uuid(),
  stayId: z.string().uuid().optional(),
  hotelName: optionalString(180),
  hotelCategory: optionalString(80),
  roomType: optionalString(80),
  checkInTime: optionalString(20),
  checkOutTime: optionalString(20),
  isIncluded: boolField.default(true),
  images: jsonStringArray
});

export const deleteStaySchema = z.object({ stayId: z.string().uuid(), packageId: z.string().uuid() });

export const foodSchema = z.object({
  dayId: z.string().uuid(),
  breakfastIncluded: boolField.default(false),
  lunchIncluded: boolField.default(false),
  dinnerIncluded: boolField.default(false),
  snacksIncluded: boolField.default(false),
  customFoodNotes: optionalString(1500)
});

export const transportSchema = z.object({
  dayId: z.string().uuid(),
  pickupLocation: optionalString(180),
  dropLocation: optionalString(180),
  vehicleCategoryId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
  distance: optionalString(80),
  approxTravelTime: optionalString(80)
});

export const notesSchema = z.object({
  dayId: z.string().uuid(),
  specialInstructions: optionalString(2000),
  customerNotes: optionalString(2000),
  internalAdminNotes: optionalString(2000)
});

export const saveItineraryTemplateSchema = z.object({
  packageId: z.string().uuid(),
  name: z.string().trim().min(2).max(180),
  description: optionalString(1000)
});

export const applyItineraryTemplateSchema = z.object({
  templateId: z.string().uuid(),
  packageId: z.string().uuid(),
  mode: z.enum(["append", "replace"]).default("append")
});

export const deleteItineraryTemplateSchema = z.object({ templateId: z.string().uuid() });

export type AddPackageDayInput = z.infer<typeof addPackageDaySchema>;
export type UpdatePackageDayInput = z.infer<typeof updatePackageDaySchema>;
export type ActivityInput = z.infer<typeof activitySchema>;
export type StayInput = z.infer<typeof staySchema>;
export type FoodInput = z.infer<typeof foodSchema>;
export type TransportInput = z.infer<typeof transportSchema>;
export type NotesInput = z.infer<typeof notesSchema>;
export type SaveItineraryTemplateInput = z.infer<typeof saveItineraryTemplateSchema>;
