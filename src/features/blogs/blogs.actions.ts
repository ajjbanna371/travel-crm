"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { createBlogSchema, deleteBlogSchema, updateBlogSchema, uploadBlogBannerSchema } from "./blogs.schema";
import { createBlog, softDeleteBlog, updateBlog, uploadBlogBanner } from "./blogs.service";
import type { BlogActionResult, BlogContext } from "./blogs.types";

async function context(permission: string): Promise<BlogContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined]));
}

function safeError<T = unknown>(error: unknown): BlogActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

function revalidate(id?: string) {
  revalidatePath("/agency/blogs");
  revalidatePath("/agency/dashboard");
  if (id) {
    revalidatePath(`/agency/blogs/${id}`);
    revalidatePath(`/agency/blogs/${id}/edit`);
  }
}

const blogKeys = ["title", "slug", "category", "metaTitle", "metaDescription", "description"];

export async function createBlogAction(formData: FormData): Promise<BlogActionResult<{ id: string }>> {
  try {
    const ctx = await context("blog.create");
    const parsed = createBlogSchema.parse(values(formData, blogKeys));
    const blog = await createBlog(ctx, parsed);
    const file = formData.get("bannerFile");
    if (file instanceof File && file.size > 0) await uploadBlogBanner(ctx, blog.id, file);
    revalidate(blog.id);
    return { success: true, message: "Blog created.", data: { id: blog.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function updateBlogAction(formData: FormData): Promise<BlogActionResult<{ id: string }>> {
  try {
    const ctx = await context("blog.update");
    const parsed = updateBlogSchema.parse({ id: formData.get("id"), ...values(formData, blogKeys) });
    const blog = await updateBlog(ctx, parsed.id, parsed);
    const file = formData.get("bannerFile");
    if (file instanceof File && file.size > 0) await uploadBlogBanner(ctx, blog.id, file);
    revalidate(blog.id);
    return { success: true, message: "Blog updated.", data: { id: blog.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function deleteBlogAction(formData: FormData): Promise<BlogActionResult> {
  try {
    const ctx = await context("blog.delete");
    const parsed = deleteBlogSchema.parse({ id: formData.get("id") });
    await softDeleteBlog(ctx, parsed.id);
    revalidate(parsed.id);
    return { success: true, message: "Blog deleted." };
  } catch (error) {
    return safeError(error);
  }
}

export async function uploadBlogBannerAction(formData: FormData): Promise<BlogActionResult> {
  try {
    const ctx = await context("blog.update");
    const parsed = uploadBlogBannerSchema.parse({ id: formData.get("id") });
    const file = formData.get("bannerFile");
    if (!(file instanceof File) || file.size <= 0) throw new Error("Choose a banner image.");
    await uploadBlogBanner(ctx, parsed.id, file);
    revalidate(parsed.id);
    return { success: true, message: "Blog banner uploaded." };
  } catch (error) {
    return safeError(error);
  }
}
