import { z } from "zod";
import { PACKAGE_CATEGORIES } from "@/features/packages/packages.constants";

const emptyToUndefined = (value: unknown) => value === "" || value === null ? undefined : value;
const optionalString = (max: number) => z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());
const optionalMoney = z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional());
const email = z.preprocess((value) => typeof value === "string" && value.trim() ? value.trim().toLowerCase() : undefined, z.string().email().optional());

export const publicPackageFiltersSchema = z.object({
  search: optionalString(120),
  destination: optionalString(150),
  category: z.preprocess(emptyToUndefined, z.enum(PACKAGE_CATEGORIES).optional()),
  priceMin: optionalMoney,
  priceMax: optionalMoney,
  daysMin: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
  daysMax: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
  date: optionalString(40),
  sort: z.preprocess(emptyToUndefined, z.enum(["latest", "price_asc", "price_desc", "days_asc", "popular"]).default("latest")),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(1))
});

const baseInquiry = z.object({
  name: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(7).max(20),
  whatsapp: optionalString(20),
  email,
  travelDate: optionalString(40),
  adults: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().default(1)),
  children: z.preprocess(emptyToUndefined, z.coerce.number().int().min(0).default(0)),
  budget: optionalMoney,
  customRequirement: optionalString(3000)
}).transform((data) => ({ ...data, whatsapp: data.whatsapp || data.mobile }));

export const bookingInquirySchema = baseInquiry.and(z.object({
  packageSlug: z.string().trim().min(1),
  destination: z.string().trim().min(2).max(150),
  pickupCity: optionalString(120),
  paymentPreference: optionalString(120)
}));

export const customPackageRequestSchema = baseInquiry.and(z.object({
  destination: z.string().trim().min(2).max(150),
  preferredHotelType: optionalString(120),
  vehiclePreference: optionalString(120),
  foodPreference: optionalString(120),
  numberOfDays: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().max(60).optional())
}));

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(20),
  email,
  message: z.string().trim().min(2).max(3000)
});

export type PublicPackageFiltersInput = z.infer<typeof publicPackageFiltersSchema>;
export type BookingInquiryInput = z.infer<typeof bookingInquirySchema>;
export type CustomPackageRequestInput = z.infer<typeof customPackageRequestSchema>;
export type ContactInquiryInput = z.infer<typeof contactInquirySchema>;
