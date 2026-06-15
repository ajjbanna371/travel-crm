import { and, asc, count, desc, eq, gte, like, isNull, lte, or, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import {
  agencies,
  blogs,
  bookingCustomizations,
  bookings,
  customers,
  leads,
  notifications,
  fileAssets,
  platformSettings,
  packageDayActivities,
  packageDays,
  packageFoods,
  packageImages,
  packageNotes,
  packageStays,
  packageTransports,
  packages,
  users
} from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { FALLBACK_HERO_IMAGE, FALLBACK_TESTIMONIALS, PUBLIC_PACKAGE_PAGE_SIZE } from "./public.constants";
import { DEFAULT_PLATFORM_SETTINGS } from "@/features/super-admin/super-admin.constants";
import type { BookingInquiryInput, ContactInquiryInput, CustomPackageRequestInput, PublicPackageFiltersInput } from "./public.schema";
import type { PublicAgencyContext, PublicItineraryDay, PublicPackage } from "./public.types";

const stays = packageStays as any;
const foods = packageFoods as any;
const transports = packageTransports as any;
const notesTable = packageNotes as any;
const DEFAULT_PUBLIC_PLATFORM_SETTINGS = DEFAULT_PLATFORM_SETTINGS;
const FALLBACK_PUBLIC_SETTINGS = {
  heroTitle: "Travel CRM",
  heroSubtitle: "Public site is not configured yet.",
  heroImageUrl: FALLBACK_HERO_IMAGE,
  aboutContent: "Public site is not configured yet.",
  contactEmail: null,
  contactPhone: null,
  whatsappNumber: null,
  address: null,
  seoTitle: "Travel CRM",
  seoDescription: "Public travel site is not configured yet.",
  showBlogsPage: false,
  showGalleryPage: false,
  testimonials: FALLBACK_TESTIMONIALS
};

const FALLBACK_PUBLIC_CONTEXT: PublicAgencyContext = {
  agencyId: "",
  agencySlug: "public",
  agencyName: "Travel CRM",
  logoUrl: null,
  whatsappNumber: null,
  contactPhone: null,
  contactEmail: null,
  address: null,
  branding: FALLBACK_PUBLIC_SETTINGS
};

function clean(value?: string | null) {
  return value && value.trim() ? value.trim() : null;
}

function money(value: unknown) {
  return value === undefined || value === null || value === "" ? null : Number(value).toFixed(2);
}

function publicWhere(context: PublicAgencyContext, filters: PublicPackageFiltersInput = { page: 1, sort: "latest" }) {
  const where = [eq(packages.agencyId, context.agencyId), eq(packages.status, "PUBLISHED" as const), isNull(packages.deletedAt)];
  if (filters.search) {
    const term = `%${filters.search}%`;
    where.push(or(like(packages.title, term), like(packages.destination, term), like(packages.shortDescription, term))!);
  }
  if (filters.destination) where.push(like(packages.destination, `%${filters.destination}%`));
  if (filters.category) where.push(eq(packages.category, filters.category));
  if (filters.priceMin !== undefined) where.push(gte(packages.finalPrice, money(filters.priceMin)!));
  if (filters.priceMax !== undefined) where.push(lte(packages.finalPrice, money(filters.priceMax)!));
  if (filters.daysMin !== undefined) where.push(gte(packages.days, filters.daysMin));
  if (filters.daysMax !== undefined) where.push(lte(packages.days, filters.daysMax));
  if (filters.date) where.push(sql`json_contains(${packages.availableDates}, json_quote(${filters.date}))`);
  return where;
}

function order(filters: PublicPackageFiltersInput) {
  if (filters.sort === "price_asc") return asc(packages.finalPrice);
  if (filters.sort === "price_desc") return desc(packages.finalPrice);
  if (filters.sort === "days_asc") return asc(packages.days);
  return desc(packages.createdAt);
}

export async function getAgencyPublicSettings(agencyId: string) {
  try {
    const [platform] = await db.select().from(platformSettings).where(eq(platformSettings.key, "default")).limit(1);
    const platformConfig = { ...DEFAULT_PUBLIC_PLATFORM_SETTINGS, ...(platform?.value ?? {}) };
    const [agency] = await db.select().from(agencies).where(and(eq(agencies.id, agencyId), eq(agencies.status, "ACTIVE"), isNull(agencies.deletedAt))).limit(1);
    if (!agency) {
      return {
        ...FALLBACK_PUBLIC_SETTINGS,
        showBlogsPage: Boolean(platformConfig.showBlogsPage),
        showGalleryPage: Boolean(platformConfig.showGalleryPage)
      };
    }
    return {
      heroTitle: `Plan memorable trips with ${agency.name}`,
      heroSubtitle: "Curated packages, custom itineraries, verified stays, and responsive travel support.",
      heroImageUrl: FALLBACK_HERO_IMAGE,
      aboutContent: `${agency.name} creates practical, premium travel experiences with transparent pricing and local operating support.`,
      contactEmail: agency.businessEmail || agency.ownerEmail,
      contactPhone: agency.businessPhone || agency.ownerPhone,
      whatsappNumber: agency.whatsappNumber || agency.businessPhone || agency.ownerPhone,
      address: [agency.address, agency.city, agency.state, agency.country].filter(Boolean).join(", "),
      socialLinks: {},
      testimonials: FALLBACK_TESTIMONIALS,
      seoTitle: `${agency.name} Travel Packages`,
      seoDescription: `Browse published tour packages and custom travel plans from ${agency.name}.`,
      showBlogsPage: Boolean(platformConfig.showBlogsPage),
      showGalleryPage: Boolean(platformConfig.showGalleryPage)
    };
  } catch {
    return FALLBACK_PUBLIC_SETTINGS;
  }
}

export async function getPublicAgencyContext(agencySlug?: string): Promise<PublicAgencyContext> {
  await headers();
  try {
    const where = agencySlug ? and(eq(agencies.slug, agencySlug), eq(agencies.status, "ACTIVE"), isNull(agencies.deletedAt)) : and(eq(agencies.status, "ACTIVE"), isNull(agencies.deletedAt));
    const rows = await db.select().from(agencies).where(where).orderBy(asc(agencies.createdAt)).limit(1);
    const agency = rows[0];
    if (!agency) return FALLBACK_PUBLIC_CONTEXT;
    const settings = await getAgencyPublicSettings(agency.id);
    return {
      agencyId: agency.id,
      agencySlug: agency.slug,
      agencyName: agency.name,
      logoUrl: agency.logoUrl,
      whatsappNumber: settings.whatsappNumber,
      contactPhone: settings.contactPhone,
      contactEmail: settings.contactEmail,
      address: settings.address,
      branding: {
        heroTitle: settings.heroTitle,
        heroSubtitle: settings.heroSubtitle,
        heroImageUrl: settings.heroImageUrl,
        seoTitle: settings.seoTitle,
        seoDescription: settings.seoDescription,
        aboutContent: settings.aboutContent,
        showBlogsPage: settings.showBlogsPage ?? false,
        showGalleryPage: settings.showGalleryPage ?? false,
        testimonials: settings.testimonials
      }
    };
  } catch {
    return FALLBACK_PUBLIC_CONTEXT;
  }
}

function assertPublicAgencyConfigured(context: PublicAgencyContext) {
  if (!context.agencyId) throw new Error("Public site is not configured.");
}

async function attachImages(context: PublicAgencyContext, rows: Array<typeof packages.$inferSelect>): Promise<PublicPackage[]> {
  return Promise.all(rows.map(async (pkg) => {
    const gallery = await db.select().from(packageImages).where(and(eq(packageImages.agencyId, context.agencyId), eq(packageImages.packageId, pkg.id))).orderBy(asc(packageImages.sortOrder), asc(packageImages.createdAt));
    return { ...pkg, gallery, imageUrl: pkg.bannerImageUrl || gallery[0]?.imageUrl || null };
  }));
}

function blogVisible(context: PublicAgencyContext) {
  return Boolean(context.branding.showBlogsPage);
}

function galleryVisible(context: PublicAgencyContext) {
  return Boolean(context.branding.showGalleryPage);
}

async function trySendPublicInquiryWhatsApp(params: { agencyId: string; userId: string; toNumber: string; message: string }) {
  try {
    const { queueWhatsAppText } = await import("@/features/whatsapp/whatsapp.queue");
    await queueWhatsAppText(params);
  } catch {
    return;
  }
}

export async function listPublicPackages(context: PublicAgencyContext, filters: PublicPackageFiltersInput) {
  if (!context.agencyId) return { rows: [], total: 0, page: filters.page ?? 1, pageSize: PUBLIC_PACKAGE_PAGE_SIZE };
  const page = filters.page ?? 1;
  try {
    const where = publicWhere(context, filters);
    const [total] = await db.select({ value: count(packages.id) }).from(packages).where(and(...where));
    const rows = await db.select().from(packages).where(and(...where)).orderBy(order(filters)).limit(PUBLIC_PACKAGE_PAGE_SIZE).offset((page - 1) * PUBLIC_PACKAGE_PAGE_SIZE);
    return { rows: await attachImages(context, rows), total: Number(total?.value ?? 0), page, pageSize: PUBLIC_PACKAGE_PAGE_SIZE };
  } catch {
    return { rows: [], total: 0, page, pageSize: PUBLIC_PACKAGE_PAGE_SIZE };
  }
}

export async function getFeaturedPackages(context: PublicAgencyContext) {
  if (!context.agencyId) return [];
  try {
    const rows = await db.select().from(packages).where(and(eq(packages.agencyId, context.agencyId), eq(packages.status, "PUBLISHED"), eq(packages.isFeatured, true), isNull(packages.deletedAt))).orderBy(desc(packages.createdAt)).limit(6);
    return attachImages(context, rows);
  } catch {
    return [];
  }
}

export async function getPublicPackageBySlug(context: PublicAgencyContext, slug: string) {
  if (!context.agencyId) return null;
  try {
    const [pkg] = await db.select().from(packages).where(and(eq(packages.agencyId, context.agencyId), eq(packages.slug, slug), eq(packages.status, "PUBLISHED"), isNull(packages.deletedAt))).limit(1);
    if (!pkg) return null;
    return (await attachImages(context, [pkg]))[0];
  } catch {
    return null;
  }
}

export async function getPopularDestinations(context: PublicAgencyContext) {
  if (!context.agencyId) return [];
  try {
    const rows = await db.select({ destination: packages.destination, count: count(packages.id), imageUrl: sql<string | null>`max(${packages.bannerImageUrl})` }).from(packages).where(and(eq(packages.agencyId, context.agencyId), eq(packages.status, "PUBLISHED"), isNull(packages.deletedAt))).groupBy(packages.destination).orderBy(desc(count(packages.id))).limit(8);
    return rows.map((row) => ({ destination: row.destination, count: Number(row.count), imageUrl: row.imageUrl }));
  } catch {
    return [];
  }
}

export async function getSimilarPackages(context: PublicAgencyContext, packageId: string) {
  if (!context.agencyId) return [];
  try {
    const [source] = await db.select().from(packages).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), eq(packages.status, "PUBLISHED"), isNull(packages.deletedAt))).limit(1);
    if (!source) return [];
    const rows = await db.select().from(packages).where(and(eq(packages.agencyId, context.agencyId), eq(packages.status, "PUBLISHED"), isNull(packages.deletedAt), sql`${packages.id} <> ${packageId}`, or(eq(packages.destination, source.destination), eq(packages.category, source.category))!)).limit(3);
    return attachImages(context, rows);
  } catch {
    return [];
  }
}

export async function listPublicBlogs(context: PublicAgencyContext) {
  if (!context.agencyId || !blogVisible(context)) return [];
  return db.select().from(blogs).where(and(eq(blogs.agencyId, context.agencyId), isNull(blogs.deletedAt))).orderBy(desc(blogs.createdAt));
}

export async function getPublicBlogBySlug(context: PublicAgencyContext, slug: string) {
  if (!context.agencyId || !blogVisible(context)) return null;
  const [blog] = await db.select().from(blogs).where(and(eq(blogs.agencyId, context.agencyId), eq(blogs.slug, slug), isNull(blogs.deletedAt))).limit(1);
  return blog ?? null;
}

export async function listPublicGalleryPhotos(context: PublicAgencyContext) {
  if (!context.agencyId || !galleryVisible(context)) return [];
  return db.select().from(fileAssets).where(and(eq(fileAssets.agencyId, context.agencyId), eq(fileAssets.relatedEntityType, "Gallery"), isNull(fileAssets.deletedAt))).orderBy(desc(fileAssets.createdAt));
}

export async function getPublicPackageItinerary(context: PublicAgencyContext, packageId: string): Promise<PublicItineraryDay[]> {
  if (!context.agencyId) return [];
  try {
    const days = await db.select().from(packageDays).where(and(eq(packageDays.agencyId, context.agencyId), eq(packageDays.packageId, packageId))).orderBy(asc(packageDays.sortOrder), asc(packageDays.dayNumber));
    return Promise.all(days.map(async (day) => {
      const [activities, stay, food, transport, notes] = await Promise.all([
        db.select().from(packageDayActivities).where(and(eq(packageDayActivities.agencyId, context.agencyId), eq(packageDayActivities.packageDayId, day.id))).orderBy(asc(packageDayActivities.sortOrder)),
        db.select().from(stays).where(and(eq(stays.agencyId, context.agencyId), eq(stays.packageDayId, day.id))).limit(1) as any,
        db.select().from(foods).where(and(eq(foods.agencyId, context.agencyId), eq(foods.packageDayId, day.id))).limit(1) as any,
        db.select().from(transports).where(and(eq(transports.agencyId, context.agencyId), eq(transports.packageDayId, day.id))).limit(1) as any,
        db.select({ id: notesTable.id, agencyId: notesTable.agencyId, packageDayId: notesTable.packageDayId, specialInstructions: notesTable.specialInstructions, customerNotes: notesTable.customerNotes, createdAt: notesTable.createdAt, updatedAt: notesTable.updatedAt }).from(notesTable).where(and(eq(notesTable.agencyId, context.agencyId), eq(notesTable.packageDayId, day.id))).limit(1) as any
      ]);
      return { ...day, activities, stay: stay[0] ?? null, food: food[0] ?? null, transport: transport[0] ?? null, notes: notes[0] ?? null } as PublicItineraryDay;
    }));
  } catch {
    return [];
  }
}

async function findOrCreateCustomer(tx: any, context: PublicAgencyContext, data: { name: string; mobile: string; whatsapp?: string | null; email?: string | null; notes?: string | null }) {
  const [existing] = await tx.select().from(customers).where(and(eq(customers.agencyId, context.agencyId), or(eq(customers.mobile, data.mobile), data.email ? eq(customers.email, data.email) : eq(customers.mobile, data.mobile))!, isNull(customers.deletedAt))).limit(1);
  if (existing) return existing;
  const [customer] = await tx.insert(customers).values({ agencyId: context.agencyId, name: data.name, mobile: data.mobile, whatsapp: data.whatsapp ?? data.mobile, email: data.email ?? null, country: "India", customerType: "INDIVIDUAL", leadSource: "WEBSITE", status: "NEW", notes: data.notes ?? null }).returning();
  return customer;
}

export async function notifyAgencyOfNewInquiry(context: PublicAgencyContext, data: { title: string; message: string; metadata?: Record<string, unknown> }) {
  if (!context.agencyId) return;
  const admins = await db.select({ id: users.id }).from(users).where(and(eq(users.agencyId, context.agencyId), eq(users.userRole, "AGENCY_ADMIN"), eq(users.isActive, true), isNull(users.deletedAt))).limit(5);
  await db.insert(notifications).values((admins.length ? admins : [{ id: null }]).map((admin) => ({ agencyId: context.agencyId, userId: admin.id, title: data.title, message: data.message, type: "INFO" as const, metadata: data.metadata ?? null })));
}

export async function createBookingInquiry(context: PublicAgencyContext, packageId: string, data: BookingInquiryInput) {
  assertPublicAgencyConfigured(context);
  const pkg = await getPublicPackageBySlug(context, data.packageSlug);
  if (!pkg || pkg.id !== packageId) throw new Error("Package is not available.");
  const result = await db.transaction(async (tx) => {
    const customer = await findOrCreateCustomer(tx, context, { name: data.name, mobile: data.mobile, whatsapp: data.whatsapp, email: data.email, notes: data.customRequirement });
    const passengers = data.adults + data.children;
    const [lead] = await tx.insert(leads).values({ agencyId: context.agencyId, name: data.name, phone: data.mobile, whatsapp: data.whatsapp, email: data.email ?? null, destination: data.destination, travelDate: data.travelDate ? new Date(data.travelDate) : null, persons: passengers, budget: money(data.budget), source: "WEBSITE", status: "NEW", notes: `Package inquiry: ${pkg.title}\nPickup: ${data.pickupCity ?? "-"}\nPayment preference: ${data.paymentPreference ?? "-"}\n${data.customRequirement ?? ""}` }).returning();
    const [booking] = await tx.insert(bookings).values({ agencyId: context.agencyId, bookingNumber: `WEB-${Date.now()}`, customerId: customer.id, packageId: pkg.id, travelDate: data.travelDate ? new Date(data.travelDate) : new Date(), passengers, adults: data.adults, children: data.children, pickupLocation: clean(data.pickupCity), bookingAmount: money(pkg.finalPrice) ?? "0.00", advanceAmount: "0.00", pendingAmount: money(pkg.finalPrice) ?? "0.00", paymentStatus: "PENDING", bookingStatus: "INQUIRY_RECEIVED", tripStatus: "NOT_STARTED", notes: data.customRequirement ?? null }).returning({ id: bookings.id });
    await tx.update(leads).set({ convertedCustomerId: customer.id, convertedBookingId: booking.id }).where(eq(leads.id, lead.id));
    return { customer, lead, booking };
  });
  await trySendPublicInquiryWhatsApp({ agencyId: context.agencyId, userId: result.lead.id, toNumber: data.whatsapp || data.mobile, message: `Hi ${data.name}, we received your inquiry for ${pkg.title}.` });
  await notifyAgencyOfNewInquiry(context, { title: "New package inquiry", message: `${data.name} asked about ${pkg.title}.`, metadata: { packageId, bookingId: result.booking.id, leadId: result.lead.id } });
  await createAuditLog({ agencyId: context.agencyId, action: "PUBLIC_BOOKING_INQUIRY_CREATED", entityType: "PublicInquiry", entityId: result.lead.id, newValues: { packageId, bookingId: result.booking.id } });
  return result;
}

export async function createCustomPackageRequest(context: PublicAgencyContext, data: CustomPackageRequestInput) {
  assertPublicAgencyConfigured(context);
  const result = await db.transaction(async (tx) => {
    const customer = await findOrCreateCustomer(tx, context, { name: data.name, mobile: data.mobile, whatsapp: data.whatsapp, email: data.email, notes: data.customRequirement });
    const notes = [`Custom package request`, `Hotel: ${data.preferredHotelType ?? "-"}`, `Vehicle: ${data.vehiclePreference ?? "-"}`, `Food: ${data.foodPreference ?? "-"}`, `Days: ${data.numberOfDays ?? "-"}`, data.customRequirement ?? ""].join("\n");
    const [lead] = await tx.insert(leads).values({ agencyId: context.agencyId, name: data.name, phone: data.mobile, whatsapp: data.whatsapp, email: data.email ?? null, destination: data.destination, travelDate: data.travelDate ? new Date(data.travelDate) : null, persons: data.adults + data.children, budget: money(data.budget), source: "WEBSITE", status: "NEW", notes, convertedCustomerId: customer.id }).returning();
    const [booking] = await tx.insert(bookings).values({ agencyId: context.agencyId, bookingNumber: `WEB-CUSTOM-${Date.now()}`, customerId: customer.id, packageId: null, travelDate: data.travelDate ? new Date(data.travelDate) : new Date(), passengers: data.adults + data.children, adults: data.adults, children: data.children, dropLocation: data.destination, bookingAmount: money(data.budget) ?? "0.00", advanceAmount: "0.00", pendingAmount: money(data.budget) ?? "0.00", paymentStatus: "PENDING", bookingStatus: "INQUIRY_RECEIVED", tripStatus: "NOT_STARTED", notes }).returning({ id: bookings.id });
    const [customization] = await tx.insert(bookingCustomizations).values({ agencyId: context.agencyId, bookingId: booking.id, requestType: "CUSTOM_SUGGESTION,SPECIAL_REQUIREMENT", requestDetails: { destination: data.destination, preferredHotelType: data.preferredHotelType, vehiclePreference: data.vehiclePreference, foodPreference: data.foodPreference, numberOfDays: data.numberOfDays, budget: data.budget, customRequirement: data.customRequirement }, status: "PENDING" }).returning();
    await tx.update(leads).set({ convertedBookingId: booking.id }).where(eq(leads.id, lead.id));
    return { customer, lead, booking, customization };
  });
  await trySendPublicInquiryWhatsApp({ agencyId: context.agencyId, userId: result.lead.id, toNumber: data.whatsapp || data.mobile, message: `Hi ${data.name}, we received your custom package request for ${data.destination}.` });
  await notifyAgencyOfNewInquiry(context, { title: "New custom package request", message: `${data.name} requested a custom trip to ${data.destination}.`, metadata: { leadId: result.lead.id, bookingId: result.booking.id, customizationId: result.customization.id } });
  await createAuditLog({ agencyId: context.agencyId, action: "PUBLIC_CUSTOM_PACKAGE_REQUEST_CREATED", entityType: "PublicInquiry", entityId: result.lead.id, newValues: { destination: data.destination, bookingId: result.booking.id, customizationId: result.customization.id } });
  return result;
}

export async function createContactInquiry(context: PublicAgencyContext, data: ContactInquiryInput) {
  assertPublicAgencyConfigured(context);
  const [lead] = await db.insert(leads).values({ agencyId: context.agencyId, name: data.name, phone: data.phone, whatsapp: data.phone, email: data.email ?? null, destination: "General inquiry", persons: 1, source: "WEBSITE", status: "NEW", notes: data.message }).returning();
  await trySendPublicInquiryWhatsApp({ agencyId: context.agencyId, userId: lead.id, toNumber: data.phone, message: `Hi ${data.name}, we received your message.` });
  await notifyAgencyOfNewInquiry(context, { title: "New contact inquiry", message: `${data.name} sent a contact message.`, metadata: { leadId: lead.id } });
  await createAuditLog({ agencyId: context.agencyId, action: "PUBLIC_CONTACT_INQUIRY_CREATED", entityType: "PublicInquiry", entityId: lead.id });
  return lead;
}
