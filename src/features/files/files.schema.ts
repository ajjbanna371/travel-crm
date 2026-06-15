import { z } from "zod";
import { FILE_ASSET_TYPES, FILE_VISIBILITIES } from "@/features/files/files.constants";

const fileTypeEnum = z.enum(FILE_ASSET_TYPES);
const visibilityEnum = z.enum(FILE_VISIBILITIES);

export const uploadFileSchema = z.object({
  fileType: fileTypeEnum,
  relatedEntityType: z.string().max(80).optional(),
  relatedEntityId: z.string().uuid().optional(),
  visibility: visibilityEnum.optional()
});

export const deleteFileSchema = z.object({
  fileId: z.string().uuid()
});

export const replaceFileSchema = z.object({
  fileId: z.string().uuid(),
  fileType: fileTypeEnum.optional(),
  relatedEntityType: z.string().max(80).optional(),
  relatedEntityId: z.string().uuid().optional(),
  visibility: visibilityEnum.optional()
});

export const signedUrlSchema = z.object({
  fileId: z.string().uuid(),
  expiresIn: z.coerce.number().int().min(60).max(3600).default(600)
});

export const fileFiltersSchema = z.object({
  agencyId: z.string().uuid().optional(),
  fileType: fileTypeEnum.optional(),
  visibility: visibilityEnum.optional(),
  uploadedById: z.string().uuid().optional(),
  relatedEntityType: z.string().max(80).optional(),
  relatedEntityId: z.string().uuid().optional(),
  search: z.string().trim().max(200).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50)
});
