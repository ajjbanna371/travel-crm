import { and, desc, eq, isNull, like, or } from "drizzle-orm";
import { db } from "@/db";
import { blogs, fileAssets } from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { uploadFile, validateImageFile } from "@/lib/storage";
import { BLOG_AUDIT_EVENTS } from "./blogs.constants";
import type { CreateBlogInput, UpdateBlogInput } from "./blogs.schema";
import type { BlogContext } from "./blogs.types";

function clean(value?: string | null) {
  return value && value.trim() ? value.trim() : null;
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 160) || "blog";
}

export async function generateUniqueBlogSlug(context: BlogContext, titleOrSlug: string, existingId?: string) {
  const base = slugify(titleOrSlug);
  let slug = base;
  let index = 1;
  while (true) {
    const [existing] = await db.select({ id: blogs.id }).from(blogs).where(and(eq(blogs.agencyId, context.agencyId), eq(blogs.slug, slug))).limit(1);
    if (!existing || existing.id === existingId) return slug;
    index += 1;
    slug = `${base}-${index}`;
  }
}

export async function listBlogs(context: BlogContext, search?: string) {
  const where = [eq(blogs.agencyId, context.agencyId), isNull(blogs.deletedAt)];
  if (search) {
    const term = `%${search}%`;
    where.push(or(like(blogs.title, term), like(blogs.slug, term), like(blogs.category, term))!);
  }
  return db.select().from(blogs).where(and(...where)).orderBy(desc(blogs.createdAt));
}

export async function getBlogById(context: BlogContext, id: string) {
  const [blog] = await db.select().from(blogs).where(and(eq(blogs.id, id), eq(blogs.agencyId, context.agencyId), isNull(blogs.deletedAt))).limit(1);
  return blog ?? null;
}

async function assertBlog(context: BlogContext, id: string) {
  const blog = await getBlogById(context, id);
  if (!blog) throw new Error("Blog not found.");
  return blog;
}

export async function createBlog(context: BlogContext, data: CreateBlogInput) {
  const slug = await generateUniqueBlogSlug(context, data.slug || data.title);
  const [blog] = await db.insert(blogs).values({
    agencyId: context.agencyId,
    title: data.title,
    slug,
    category: clean(data.category),
    metaTitle: clean(data.metaTitle),
    metaDescription: clean(data.metaDescription),
    description: clean(data.description),
    createdById: context.userId
  }).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BLOG_AUDIT_EVENTS.CREATED, entityType: "Blog", entityId: blog.id, newValues: blog });
  return blog;
}

export async function updateBlog(context: BlogContext, id: string, data: UpdateBlogInput) {
  const old = await assertBlog(context, id);
  const slug = await generateUniqueBlogSlug(context, data.slug || data.title || old.title, id);
  const [blog] = await db.update(blogs).set({
    title: data.title ?? old.title,
    slug,
    category: data.category === undefined ? old.category : clean(data.category),
    metaTitle: data.metaTitle === undefined ? old.metaTitle : clean(data.metaTitle),
    metaDescription: data.metaDescription === undefined ? old.metaDescription : clean(data.metaDescription),
    description: data.description === undefined ? old.description : clean(data.description),
    updatedAt: new Date()
  }).where(and(eq(blogs.id, id), eq(blogs.agencyId, context.agencyId), isNull(blogs.deletedAt))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BLOG_AUDIT_EVENTS.UPDATED, entityType: "Blog", entityId: id, oldValues: old, newValues: blog });
  return blog;
}

export async function softDeleteBlog(context: BlogContext, id: string) {
  const old = await assertBlog(context, id);
  await db.update(blogs).set({ slug: `${old.slug}-deleted-${Date.now()}`, deletedAt: new Date(), updatedAt: new Date() }).where(and(eq(blogs.id, id), eq(blogs.agencyId, context.agencyId), isNull(blogs.deletedAt)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BLOG_AUDIT_EVENTS.DELETED, entityType: "Blog", entityId: id, oldValues: old });
}

export async function uploadBlogBanner(context: BlogContext, id: string, file: File) {
  await assertBlog(context, id);
  validateImageFile(file, "PUBLIC_SITE_IMAGE");
  const uploaded = await uploadFile(file, { folder: `agencies/${context.agencyId}/blogs/${id}/banner`, fileType: "PUBLIC_SITE_IMAGE" });
  const [blog] = await db.update(blogs).set({ bannerImageUrl: uploaded.fileUrl, updatedAt: new Date() }).where(and(eq(blogs.id, id), eq(blogs.agencyId, context.agencyId), isNull(blogs.deletedAt))).returning();
  await db.insert(fileAssets).values({
    agencyId: context.agencyId,
    uploadedById: context.userId,
    type: "PUBLIC_SITE_IMAGE",
    fileName: file.name,
    fileUrl: uploaded.fileUrl,
    storageKey: uploaded.storageKey,
    bucket: uploaded.bucket,
    visibility: "PUBLIC",
    mimeType: uploaded.mimeType,
    size: uploaded.size,
    checksum: uploaded.checksum ?? null,
    width: uploaded.width ?? null,
    height: uploaded.height ?? null,
    relatedEntityType: "Blog",
    relatedEntityId: id,
    metadata: { blogId: id }
  });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: BLOG_AUDIT_EVENTS.BANNER_UPLOADED, entityType: "Blog", entityId: id, newValues: { fileUrl: uploaded.fileUrl } });
  return blog;
}
