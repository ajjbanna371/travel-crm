import { z } from "zod";
import { PACKAGE_CATEGORIES, PACKAGE_STATUSES } from "./packages.constants";

const emptyToUndefined = (value: unknown) => value === "" || value === null ? undefined : value;
const numberField = z.preprocess(emptyToUndefined, z.coerce.number().min(0));
const optionalNumberField = z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional());
const intField = (min: number, max: number) => z.preprocess(emptyToUndefined, z.coerce.number().int().min(min).max(max));
const optionalString = z.preprocess(emptyToUndefined, z.string().optional());

const stringArray = z.preprocess((value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
    return value.split("\n").map((item) => item.trim()).filter(Boolean);
  }
  return [];
}, z.array(z.string().trim().min(1)).default([]));

const dateArray = z.preprocess((value) => {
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

const packageBaseSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: optionalString,
  destination: z.string().trim().min(2).max(150),
  startLocation: optionalString,
  endLocation: optionalString,
  category: z.enum(PACKAGE_CATEGORIES),
  duration: z.string().trim().min(1).max(80),
  days: intField(1, 365),
  nights: intField(0, 364),
  startingPrice: numberField,
  finalPrice: numberField,
  discount: optionalNumberField,
  bannerImageUrl: optionalString,
  shortDescription: z.string().trim().min(1).max(3000),
  fullDescription: z.preprocess(emptyToUndefined, z.string().max(20000).optional()),
  inclusions: stringArray,
  exclusions: stringArray,
  termsAndConditions: z.preprocess(emptyToUndefined, z.string().max(20000).optional()),
  cancellationPolicy: z.preprocess(emptyToUndefined, z.string().max(20000).optional()),
  availableDates: dateArray,
  status: z.enum(PACKAGE_STATUSES).default("DRAFT"),
  isFeatured: z.preprocess((value) => value === "true" || value === true || value === "on", z.boolean().default(false))
});

export const createPackageSchema = packageBaseSchema.superRefine((data, ctx) => {
  if (data.nights > data.days) ctx.addIssue({ code: "custom", path: ["nights"], message: "Nights cannot exceed days." });
});

export const updatePackageSchema = packageBaseSchema.partial().extend({ id: z.string().uuid() });

export const packageFiltersSchema = z.object({
  search: optionalString,
  status: z.preprocess(emptyToUndefined, z.enum(PACKAGE_STATUSES).optional()),
  category: z.preprocess(emptyToUndefined, z.enum(PACKAGE_CATEGORIES).optional()),
  featured: z.preprocess(emptyToUndefined, z.enum(["true", "false"]).optional()),
  priceMin: optionalNumberField,
  priceMax: optionalNumberField,
  daysMin: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).optional()),
  daysMax: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).optional()),
  from: optionalString,
  to: optionalString,
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(1)),
  pageSize: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(100).default(10)),
  sortBy: z.preprocess(emptyToUndefined, z.enum(["createdAt", "title", "destination", "finalPrice", "days", "status"]).optional()),
  sortDir: z.preprocess(emptyToUndefined, z.enum(["asc", "desc"]).optional())
});

export const packageGalleryUploadSchema = z.object({ packageId: z.string().uuid() });
export const packageGalleryUrlSchema = z.object({
  packageId: z.string().uuid(),
  imageUrls: z.preprocess((value) => {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
      return value.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
    }
    return [];
  }, z.array(z.string().trim().url()).min(1))
});
export const packageImageReorderSchema = z.object({
  packageId: z.string().uuid(),
  imageOrders: z.preprocess((value) => typeof value === "string" ? JSON.parse(value) : value, z.array(z.object({ id: z.string().uuid(), sortOrder: z.coerce.number().int().min(0), altText: optionalString })))
});
export const packageStatusUpdateSchema = z.object({ id: z.string().uuid(), status: z.enum(PACKAGE_STATUSES) });
export const packagePdfSchema = z.object({ id: z.string().uuid() });
export const deletePackageSchema = z.object({ id: z.string().uuid() });
export const deletePackageImageSchema = z.object({ imageId: z.string().uuid(), packageId: z.string().uuid() });
export const exportPackagesSchema = packageFiltersSchema;

export type CreatePackageInput = z.infer<typeof createPackageSchema>;
export type UpdatePackageInput = z.infer<typeof updatePackageSchema>;
export type PackageFiltersInput = z.infer<typeof packageFiltersSchema>;
