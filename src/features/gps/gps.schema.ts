import { z } from "zod";

const emptyToUndefined = (value: unknown) => value === "" || value === null ? undefined : value;
const uuid = z.string().uuid();
const optionalText = (max: number) => z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

export const gpsFiltersSchema = z.object({
  search: optionalText(120),
  active: z.preprocess(emptyToUndefined, z.enum(["true", "false"]).optional())
});

export const createGpsProviderSchema = z.object({
  name: z.string().trim().min(2).max(120),
  apiBaseUrl: z.string().trim().url().max(255),
  apiKeyEncrypted: z.string().trim().min(2).max(255),
  isActive: z.coerce.boolean().default(true)
});

export const updateGpsProviderSchema = createGpsProviderSchema.extend({
  id: uuid
});

export const gpsProviderIdSchema = z.object({ id: uuid });

export const createGpsMappingSchema = z.object({
  vehicleId: uuid,
  providerId: uuid,
  deviceId: z.string().trim().min(2).max(120),
  lastLatitude: z.preprocess(emptyToUndefined, z.coerce.number().min(-90).max(90).optional()),
  lastLongitude: z.preprocess(emptyToUndefined, z.coerce.number().min(-180).max(180).optional()),
  lastSpeed: z.preprocess(emptyToUndefined, z.coerce.number().min(0).max(300).optional())
});

export const updateGpsMappingSchema = createGpsMappingSchema.extend({
  id: uuid
});

export const gpsMappingIdSchema = z.object({ id: uuid });

export type GpsFiltersInput = z.infer<typeof gpsFiltersSchema>;
export type CreateGpsProviderInput = z.infer<typeof createGpsProviderSchema>;
export type UpdateGpsProviderInput = z.infer<typeof updateGpsProviderSchema>;
export type CreateGpsMappingInput = z.infer<typeof createGpsMappingSchema>;
export type UpdateGpsMappingInput = z.infer<typeof updateGpsMappingSchema>;
