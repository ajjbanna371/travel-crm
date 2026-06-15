import { and, asc, count, desc, eq, gte, like, isNull, lte, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, fileAssets, packageDayActivities, packageDays, packageImages, packageStays, packageTransports, packages, vehicleCategories } from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { deleteFile, uploadFile, validateImageFile } from "@/lib/storage";
import { PACKAGE_AUDIT_EVENTS, PACKAGE_EXPORT_COLUMNS, PACKAGE_PAGE_SIZE } from "./packages.constants";
import type { CreatePackageInput, PackageFiltersInput, UpdatePackageInput } from "./packages.schema";
import type { PackageContext, PackageFilters } from "./packages.types";

function clean(value?: string | null) {
  return value && value.trim() ? value.trim() : null;
}

function money(value: unknown) {
  return value === undefined || value === null || value === "" ? null : Number(value).toFixed(2);
}

function csv(value: unknown) {
  const text = value instanceof Date ? value.toISOString() : String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 160) || "package";
}

function packageWhere(context: PackageContext, filters: PackageFilters = {}) {
  const where = [eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt)];
  if (filters.search) {
    const search = `%${filters.search}%`;
    where.push(or(like(packages.title, search), like(packages.destination, search), like(packages.slug, search))!);
  }
  if (filters.status) where.push(eq(packages.status, filters.status));
  if (filters.category) where.push(eq(packages.category, filters.category));
  if (filters.featured) where.push(eq(packages.isFeatured, filters.featured === "true"));
  if (filters.priceMin !== undefined) where.push(gte(packages.finalPrice, Number(filters.priceMin).toFixed(2)));
  if (filters.priceMax !== undefined) where.push(lte(packages.finalPrice, Number(filters.priceMax).toFixed(2)));
  if (filters.daysMin !== undefined) where.push(gte(packages.days, filters.daysMin));
  if (filters.daysMax !== undefined) where.push(lte(packages.days, filters.daysMax));
  if (filters.from) where.push(gte(packages.createdAt, new Date(filters.from)));
  if (filters.to) where.push(lte(packages.createdAt, new Date(filters.to)));
  return where;
}

function order(filters: PackageFilters) {
  const dir = filters.sortDir === "asc" ? asc : desc;
  const col = filters.sortBy === "title" ? packages.title : filters.sortBy === "destination" ? packages.destination : filters.sortBy === "finalPrice" ? packages.finalPrice : filters.sortBy === "days" ? packages.days : filters.sortBy === "status" ? packages.status : packages.createdAt;
  return dir(col);
}

export async function generateUniquePackageSlug(context: PackageContext, title: string, existingId?: string) {
  const base = slugify(title);
  let slug = base;
  let index = 1;
  while (true) {
    const [existing] = await db.select({ id: packages.id }).from(packages).where(and(eq(packages.agencyId, context.agencyId), eq(packages.slug, slug))).limit(1);
    if (!existing || existing.id === existingId) return slug;
    index += 1;
    slug = `${base}-${index}`;
  }
}

export async function listPackages(context: PackageContext, filters: PackageFilters = {}) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? PACKAGE_PAGE_SIZE;
  const where = packageWhere(context, filters);
  const [total] = await db.select({ value: count(packages.id) }).from(packages).where(and(...where));
  const rows = await db
    .select({
      id: packages.id,
      title: packages.title,
      slug: packages.slug,
      destination: packages.destination,
      category: packages.category,
      duration: packages.duration,
      days: packages.days,
      nights: packages.nights,
      startingPrice: packages.startingPrice,
      finalPrice: packages.finalPrice,
      discount: packages.discount,
      bannerImageUrl: packages.bannerImageUrl,
      status: packages.status,
      isFeatured: packages.isFeatured,
      bookingsCount: sql<number>`count(${bookings.id})`,
      createdAt: packages.createdAt
    })
    .from(packages)
    .leftJoin(bookings, and(eq(bookings.packageId, packages.id), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)))
    .where(and(...where))
    .groupBy(packages.id)
    .orderBy(order(filters))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  return { rows: rows.map((row) => ({ ...row, bookingsCount: Number(row.bookingsCount ?? 0) })), total: Number(total?.value ?? 0), page, pageSize };
}

export async function getPackageById(context: PackageContext, packageId: string) {
  const [pkg] = await db.select().from(packages).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).limit(1);
  if (!pkg) return null;
  const [images, bookingStats] = await Promise.all([
    db.select().from(packageImages).where(and(eq(packageImages.agencyId, context.agencyId), eq(packageImages.packageId, packageId))).orderBy(asc(packageImages.sortOrder), asc(packageImages.createdAt)),
    db.select({ bookingsCount: count(bookings.id), revenue: sql<string>`coalesce(sum(${bookings.bookingAmount}), 0)` }).from(bookings).where(and(eq(bookings.agencyId, context.agencyId), eq(bookings.packageId, packageId), isNull(bookings.deletedAt)))
  ]);
  return { ...pkg, images, bookingsCount: Number(bookingStats[0]?.bookingsCount ?? 0), revenue: Number(bookingStats[0]?.revenue ?? 0) };
}

export async function getPackageBySlug(context: PackageContext, slug: string) {
  const [pkg] = await db.select().from(packages).where(and(eq(packages.agencyId, context.agencyId), eq(packages.slug, slug), isNull(packages.deletedAt))).limit(1);
  return pkg ?? null;
}

async function assertPackage(context: PackageContext, packageId: string) {
  const pkg = await getPackageById(context, packageId);
  if (!pkg) throw new Error("Package not found.");
  return pkg;
}

function packageValues(context: PackageContext, data: CreatePackageInput, slug: string) {
  return {
    agencyId: context.agencyId,
    title: data.title,
    slug,
    destination: data.destination,
    startLocation: clean(data.startLocation),
    endLocation: clean(data.endLocation),
    category: data.category,
    duration: data.duration,
    days: data.days,
    nights: data.nights,
    startingPrice: money(data.startingPrice)!,
    finalPrice: money(data.finalPrice),
    discount: money(data.discount),
    bannerImageUrl: clean(data.bannerImageUrl),
    shortDescription: data.shortDescription,
    fullDescription: clean(data.fullDescription),
    inclusions: data.inclusions ?? [],
    exclusions: data.exclusions ?? [],
    termsAndConditions: clean(data.termsAndConditions),
    cancellationPolicy: clean(data.cancellationPolicy),
    availableDates: data.availableDates ?? [],
    status: data.status ?? "DRAFT",
    isFeatured: data.isFeatured ?? false
  };
}

export async function createPackage(context: PackageContext, data: CreatePackageInput) {
  const slug = await generateUniquePackageSlug(context, data.slug || data.title);
  const [pkg] = await db.insert(packages).values(packageValues(context, data, slug)).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.CREATED, entityType: "Package", entityId: pkg.id, newValues: pkg });
  return pkg;
}

export async function updatePackage(context: PackageContext, packageId: string, data: UpdatePackageInput) {
  const old = await assertPackage(context, packageId);
  const slug = await generateUniquePackageSlug(context, data.slug || data.title || old.title, packageId);
  const normalized: CreatePackageInput = {
    title: data.title ?? old.title,
    slug,
    destination: data.destination ?? old.destination,
    startLocation: data.startLocation ?? old.startLocation ?? undefined,
    endLocation: data.endLocation ?? old.endLocation ?? undefined,
    category: data.category ?? old.category,
    duration: data.duration ?? old.duration,
    days: data.days ?? old.days,
    nights: data.nights ?? old.nights,
    startingPrice: Number(data.startingPrice ?? old.startingPrice),
    finalPrice: Number(data.finalPrice ?? old.finalPrice ?? 0),
    discount: data.discount ?? (old.discount === null ? undefined : Number(old.discount)),
    bannerImageUrl: data.bannerImageUrl ?? old.bannerImageUrl ?? undefined,
    shortDescription: data.shortDescription ?? old.shortDescription ?? "",
    fullDescription: data.fullDescription ?? old.fullDescription ?? undefined,
    inclusions: data.inclusions ?? old.inclusions ?? [],
    exclusions: data.exclusions ?? old.exclusions ?? [],
    termsAndConditions: data.termsAndConditions ?? old.termsAndConditions ?? undefined,
    cancellationPolicy: data.cancellationPolicy ?? old.cancellationPolicy ?? undefined,
    availableDates: data.availableDates ?? old.availableDates ?? [],
    status: data.status ?? old.status,
    isFeatured: data.isFeatured ?? old.isFeatured
  };
  const values = packageValues(context, normalized, slug);
  const [pkg] = await db.update(packages).set({ ...values, updatedAt: new Date() }).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.UPDATED, entityType: "Package", entityId: packageId, oldValues: old, newValues: pkg });
  return pkg;
}

export async function softDeletePackage(context: PackageContext, packageId: string) {
  const old = await assertPackage(context, packageId);
  await db.update(packages).set({ slug: `${old.slug}-deleted-${Date.now()}`, deletedAt: new Date(), updatedAt: new Date() }).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.DELETED, entityType: "Package", entityId: packageId, oldValues: old });
}

function assertPublishable(pkg: Awaited<ReturnType<typeof assertPackage>>) {
  const missing = [];
  if (!pkg.title) missing.push("title");
  if (!pkg.destination) missing.push("destination");
  if (!pkg.category) missing.push("category");
  if (!pkg.days) missing.push("days");
  if (pkg.nights === null || pkg.nights === undefined) missing.push("nights");
  if (pkg.finalPrice === null || pkg.finalPrice === undefined) missing.push("final price");
  if (!pkg.shortDescription) missing.push("short description");
  if (missing.length) throw new Error(`Cannot publish. Missing required fields: ${missing.join(", ")}.`);
}

export async function publishPackage(context: PackageContext, packageId: string) {
  const old = await assertPackage(context, packageId);
  if (old.status === "ARCHIVED") throw new Error("Archived packages must be restored manually before publishing.");
  assertPublishable(old);
  const [pkg] = await db.update(packages).set({ status: "PUBLISHED", updatedAt: new Date() }).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.PUBLISHED, entityType: "Package", entityId: packageId, oldValues: old, newValues: pkg });
  return pkg;
}

export async function unpublishPackage(context: PackageContext, packageId: string) {
  const old = await assertPackage(context, packageId);
  if (old.status !== "PUBLISHED") throw new Error("Only published packages can be unpublished.");
  const [pkg] = await db.update(packages).set({ status: "UNPUBLISHED", updatedAt: new Date() }).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.UNPUBLISHED, entityType: "Package", entityId: packageId, oldValues: old, newValues: pkg });
  return pkg;
}

export async function archivePackage(context: PackageContext, packageId: string) {
  const old = await assertPackage(context, packageId);
  const [pkg] = await db.update(packages).set({ status: "ARCHIVED", updatedAt: new Date() }).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.ARCHIVED, entityType: "Package", entityId: packageId, oldValues: old, newValues: pkg });
  return pkg;
}

export async function uploadPackageBanner(context: PackageContext, packageId: string, file: File) {
  await assertPackage(context, packageId);
  validateImageFile(file);
  const uploaded = await uploadFile(file, { folder: `packages/${packageId}/banner` });
  const [pkg] = await db.update(packages).set({ bannerImageUrl: uploaded.fileUrl, updatedAt: new Date() }).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).returning();
  await db.insert(fileAssets).values({
    agencyId: context.agencyId,
    uploadedById: context.userId,
    type: "PACKAGE_BANNER",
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
    metadata: { packageId }
  });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.BANNER_UPLOADED, entityType: "Package", entityId: packageId, newValues: { fileUrl: uploaded.fileUrl } });
  return pkg;
}

export async function addPackageGalleryImages(context: PackageContext, packageId: string, files: File[]) {
  await assertPackage(context, packageId);
  if (!files.length) throw new Error("Choose at least one image.");
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${packageImages.sortOrder}), -1)` }).from(packageImages).where(and(eq(packageImages.agencyId, context.agencyId), eq(packageImages.packageId, packageId)));
  const rows = [];
  for (const [index, file] of files.entries()) {
    validateImageFile(file);
    const uploaded = await uploadFile(file, { folder: `packages/${packageId}/gallery` });
    const [image] = await db.insert(packageImages).values({ agencyId: context.agencyId, packageId, imageUrl: uploaded.fileUrl, altText: file.name.replace(/\.[^.]+$/, ""), sortOrder: Number(max ?? -1) + index + 1 }).returning();
    await db.insert(fileAssets).values({
      agencyId: context.agencyId,
      uploadedById: context.userId,
      type: "PACKAGE_IMAGE",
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
      metadata: { packageId, packageImageId: image.id }
    });
    rows.push(image);
  }
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.GALLERY_IMAGE_UPLOADED, entityType: "Package", entityId: packageId, newValues: { count: rows.length } });
  return rows;
}

export async function addPackageGalleryImageUrls(context: PackageContext, packageId: string, imageUrls: string[]) {
  await assertPackage(context, packageId);
  if (!imageUrls.length) throw new Error("Add at least one image URL.");
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${packageImages.sortOrder}), -1)` }).from(packageImages).where(and(eq(packageImages.agencyId, context.agencyId), eq(packageImages.packageId, packageId)));
  const rows = [];
  for (const [index, imageUrl] of imageUrls.entries()) {
    const sortOrder = Number(max ?? -1) + index + 1;
    const [image] = await db.insert(packageImages).values({ agencyId: context.agencyId, packageId, imageUrl, altText: `Package image ${sortOrder + 1}`, sortOrder }).returning();
    rows.push(image);
  }
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.GALLERY_IMAGE_UPLOADED, entityType: "Package", entityId: packageId, newValues: { count: rows.length, source: "url" } });
  return rows;
}

export async function deletePackageImage(context: PackageContext, imageId: string) {
  const [image] = await db.select().from(packageImages).where(and(eq(packageImages.id, imageId), eq(packageImages.agencyId, context.agencyId))).limit(1);
  if (!image) throw new Error("Package image not found.");
  await assertPackage(context, image.packageId);
  await db.delete(packageImages).where(and(eq(packageImages.id, imageId), eq(packageImages.agencyId, context.agencyId)));
  await deleteFile(image.imageUrl);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.GALLERY_IMAGE_DELETED, entityType: "Package", entityId: image.packageId, oldValues: image });
}

export async function reorderPackageImages(context: PackageContext, packageId: string, imageOrders: { id: string; sortOrder: number; altText?: string | null }[]) {
  await assertPackage(context, packageId);
  for (const image of imageOrders) {
    await db.update(packageImages).set({ sortOrder: image.sortOrder, altText: clean(image.altText) }).where(and(eq(packageImages.id, image.id), eq(packageImages.packageId, packageId), eq(packageImages.agencyId, context.agencyId)));
  }
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.GALLERY_REORDERED, entityType: "Package", entityId: packageId, newValues: { imageOrders } });
}

export async function getPackageStats(context: PackageContext) {
  const [row] = await db.select({
    total: count(packages.id),
    published: sql<number>`sum(case when ${packages.status} = 'PUBLISHED' then 1 else 0 end)`,
    draft: sql<number>`sum(case when ${packages.status} = 'DRAFT' then 1 else 0 end)`
  }).from(packages).where(and(eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt)));
  return { total: Number(row?.total ?? 0), published: Number(row?.published ?? 0), draft: Number(row?.draft ?? 0) };
}

export async function exportPackages(context: PackageContext, filters: PackageFiltersInput) {
  const result = await listPackages(context, { ...filters, page: 1, pageSize: 10000 });
  const lines = [PACKAGE_EXPORT_COLUMNS.join(",")];
  for (const row of result.rows) lines.push(PACKAGE_EXPORT_COLUMNS.map((column) => csv(row[column as keyof typeof row])).join(","));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.EXPORTED, entityType: "Package", newValues: { filters, count: result.rows.length } });
  return lines.join("\n");
}

export async function exportPackagePdf(context: PackageContext, packageId: string) {
  const pkg = await assertPackage(context, packageId);
  const stayTable = packageStays as any;
  const transportTable = packageTransports as any;
  const dayRows = await db.select().from(packageDays).where(and(eq(packageDays.packageId, packageId), eq(packageDays.agencyId, context.agencyId))).orderBy(asc(packageDays.sortOrder), asc(packageDays.dayNumber));
  const itineraryDays = await Promise.all(dayRows.map(async (day) => {
    const [activities, stay, transport] = await Promise.all([
      db.select().from(packageDayActivities).where(and(eq(packageDayActivities.agencyId, context.agencyId), eq(packageDayActivities.packageDayId, day.id))).orderBy(asc(packageDayActivities.sortOrder), asc(packageDayActivities.createdAt)),
      db.select().from(stayTable).where(and(eq(stayTable.agencyId, context.agencyId), eq(stayTable.packageDayId, day.id))).limit(1),
      db.select({ pickupLocation: transportTable.pickupLocation, dropLocation: transportTable.dropLocation, distance: transportTable.distance, approxTravelTime: transportTable.approxTravelTime, vehicleCategoryName: vehicleCategories.name }).from(transportTable).leftJoin(vehicleCategories, and(eq(transportTable.vehicleCategoryId, vehicleCategories.id), eq(vehicleCategories.agencyId, context.agencyId))).where(and(eq(transportTable.agencyId, context.agencyId), eq(transportTable.packageDayId, day.id))).limit(1)
    ]);
    return { day, activities, stay: stay[0] ?? null, transport: transport[0] ?? null };
  }));
  const lines: string[] = [
    pkg.title,
    `${pkg.destination} | ${pkg.duration}`,
    "",
    "Package Summary",
    `Category: ${pkg.category}`,
    `Status: ${pkg.status}`,
    `Featured: ${pkg.isFeatured ? "Yes" : "No"}`,
    `Start location: ${pkg.startLocation || "-"}`,
    `End location: ${pkg.endLocation || "-"}`,
    `Duration: ${pkg.days} days / ${pkg.nights} nights`,
    `Starting price: INR ${Number(pkg.startingPrice ?? 0).toLocaleString("en-IN")}`,
    `Final price: INR ${Number(pkg.finalPrice ?? 0).toLocaleString("en-IN")}`,
    `Discount: ${pkg.discount ? `INR ${Number(pkg.discount).toLocaleString("en-IN")}` : "-"}`,
    "",
    "Short Description",
    stripHtml(pkg.shortDescription || ""),
    "",
    "Full Description",
    stripHtml(pkg.fullDescription || "Not added."),
    "",
    "Inclusions",
    ...listLines(pkg.inclusions ?? []),
    "",
    "Exclusions",
    ...listLines(pkg.exclusions ?? []),
    "",
    "Terms and Conditions",
    stripHtml(pkg.termsAndConditions || "Not added."),
    "",
    "Cancellation Policy",
    stripHtml(pkg.cancellationPolicy || "Not added."),
    "",
    "Available Dates",
    ...listLines(pkg.availableDates ?? []),
    "",
    "Day-wise Itinerary",
    ...(itineraryDays.length ? itineraryDays.flatMap(({ day, activities, stay, transport }) => [
      `Day ${day.dayNumber}: ${day.title}`,
      `City: ${day.city || "-"}`,
      `Location: ${day.location || "-"}`,
      `Route: ${day.route || "-"}`,
      `Time: ${[day.startTime, day.endTime].filter(Boolean).join(" - ") || "-"}`,
      `Description: ${stripHtml(day.description || "Not added.")}`,
      `Hotel: ${stay?.hotelName || "-"}${stay?.hotelCategory ? ` (${stay.hotelCategory})` : ""}${stay?.roomType ? `, ${stay.roomType}` : ""}`,
      `Transport: ${[transport?.pickupLocation, transport?.dropLocation].filter(Boolean).join(" to ") || "-"}${transport?.vehicleCategoryName ? `, ${transport.vehicleCategoryName}` : ""}${transport?.approxTravelTime ? `, ${transport.approxTravelTime}` : ""}`,
      "Activities",
      ...listLines(activities.map((activity) => `${activity.name}${activity.location ? ` - ${activity.location}` : ""}${activity.price ? ` (INR ${Number(activity.price).toLocaleString("en-IN")})` : ""}`)),
      "Images",
      ...listLines(day.images ?? []),
      ""
    ]) : ["No itinerary days added."]),
    "",
    "Media",
    `Banner: ${pkg.bannerImageUrl || "-"}`,
    ...pkg.images.map((image, index) => `Image ${index + 1}: ${image.imageUrl}${image.altText ? ` (${image.altText})` : ""}`)
  ];
  const pdf = buildPackagePdf(lines);
  const filename = `${pkg.slug || slugify(pkg.title)}.pdf`;
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: PACKAGE_AUDIT_EVENTS.EXPORTED, entityType: "Package", entityId: packageId, newValues: { format: "pdf", filename } });
  return { base64: pdf.toString("base64"), filename };
}

function listLines(items: string[]) {
  return items.length ? items.map((item) => `- ${stripHtml(item)}`) : ["Not added."];
}

function stripHtml(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildPackagePdf(lines: string[]) {
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 48;
  const lineHeight = 15;
  const maxChars = 92;
  const pages: string[][] = [[]];
  let y = pageHeight - margin;

  for (const line of lines.flatMap((item) => wrapPdfLine(item, maxChars))) {
    if (y < margin) {
      pages.push([]);
      y = pageHeight - margin;
    }
    pages[pages.length - 1].push(line);
    y -= lineHeight;
  }

  const objects: string[] = [];
  const addObject = (content: string) => {
    objects.push(content);
    return objects.length;
  };
  const catalogId = addObject("<< /Type /Catalog /Pages 2 0 R >>");
  void catalogId;
  const pagesId = addObject("");
  const fontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const pageIds: number[] = [];

  for (const pageLines of pages) {
    const content = renderPdfContent(pageLines, pageHeight, margin, lineHeight);
    const contentId = addObject(`<< /Length ${Buffer.byteLength(content, "utf8")} >>\nstream\n${content}\nendstream`);
    const pageId = addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    pageIds.push(pageId);
  }

  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  const chunks = ["%PDF-1.4\n"];
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(chunks.join(""), "utf8"));
    chunks.push(`${index + 1} 0 obj\n${object}\nendobj\n`);
  }
  const xrefOffset = Buffer.byteLength(chunks.join(""), "utf8");
  chunks.push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  for (let index = 1; index < offsets.length; index += 1) chunks.push(`${String(offsets[index]).padStart(10, "0")} 00000 n \n`);
  chunks.push(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
  return Buffer.from(chunks.join(""), "utf8");
}

function wrapPdfLine(value: string, maxChars: number) {
  const sourceLines = String(value || " ").split("\n");
  const wrapped: string[] = [];
  for (const sourceLine of sourceLines) {
    if (!sourceLine.trim()) {
      wrapped.push("");
      continue;
    }
    let current = "";
    for (const word of sourceLine.split(/\s+/)) {
      if ((current + " " + word).trim().length > maxChars) {
        wrapped.push(current);
        current = word;
      } else {
        current = `${current} ${word}`.trim();
      }
    }
    wrapped.push(current);
  }
  return wrapped;
}

function renderPdfContent(lines: string[], pageHeight: number, margin: number, lineHeight: number) {
  const commands = ["BT", "/F1 11 Tf"];
  let y = pageHeight - margin;
  for (const [index, line] of lines.entries()) {
    const fontSize = index === 0 ? 18 : isSectionHeading(line) ? 13 : 11;
    commands.push(`/F1 ${fontSize} Tf`, `1 0 0 1 ${margin} ${y} Tm`, `(${escapePdfText(line)}) Tj`);
    y -= lineHeight + (fontSize > 11 ? 4 : 0);
  }
  commands.push("ET");
  return commands.join("\n");
}

function isSectionHeading(value: string) {
  return ["Package Summary", "Short Description", "Full Description", "Inclusions", "Exclusions", "Terms and Conditions", "Cancellation Policy", "Available Dates", "Day-wise Itinerary", "Activities", "Images", "Media"].includes(value);
}

function escapePdfText(value: string) {
  return value.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
