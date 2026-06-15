import { z } from "zod";

const emptyToUndefined = (value: unknown) => value === "" || value === null ? undefined : value;
const optionalString = z.preprocess(emptyToUndefined, z.string().trim().optional());

export const createBlogSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: optionalString,
  category: optionalString,
  metaTitle: z.preprocess(emptyToUndefined, z.string().trim().max(255).optional()),
  metaDescription: z.preprocess(emptyToUndefined, z.string().trim().max(500).optional()),
  description: z.preprocess(emptyToUndefined, z.string().max(50000).optional())
});

export const updateBlogSchema = createBlogSchema.partial().extend({ id: z.string().uuid() });
export const deleteBlogSchema = z.object({ id: z.string().uuid() });
export const uploadBlogBannerSchema = z.object({ id: z.string().uuid() });

export type CreateBlogInput = z.infer<typeof createBlogSchema>;
export type UpdateBlogInput = z.infer<typeof updateBlogSchema>;
