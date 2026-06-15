import { and, asc, count, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  itineraryTemplates,
  packageDayActivities,
  packageDays,
  packageFoods,
  packageNotes,
  packageStays,
  packageTransports,
  packages,
  vehicleCategories
} from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { ITINERARY_AUDIT_EVENTS, ITINERARY_MAX_DAYS } from "./itinerary.constants";
import type {
  ActivityInput,
  AddPackageDayInput,
  FoodInput,
  NotesInput,
  SaveItineraryTemplateInput,
  StayInput,
  TransportInput,
  UpdatePackageDayInput
} from "./itinerary.schema";
import type { ItineraryContext, ItineraryDayDetail } from "./itinerary.types";

const stays = packageStays as any;
const foods = packageFoods as any;
const transports = packageTransports as any;
const notesTable = packageNotes as any;

function clean(value?: string | null) {
  return value && value.trim() ? value.trim() : null;
}

function money(value: unknown) {
  return value === undefined || value === null || value === "" ? null : Number(value).toFixed(2);
}

function distance(value: unknown) {
  if (value === undefined || value === null || value === "") return null;
  const numeric = Number(String(value).replace(/[^\d.]/g, ""));
  return Number.isFinite(numeric) ? numeric.toFixed(2) : null;
}

export async function getPackageForItinerary(context: ItineraryContext, packageId: string) {
  const [pkg] = await db.select().from(packages).where(and(eq(packages.id, packageId), eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).limit(1);
  return pkg ?? null;
}

async function assertPackage(context: ItineraryContext, packageId: string) {
  const pkg = await getPackageForItinerary(context, packageId);
  if (!pkg) throw new Error("Package not found.");
  return pkg;
}

async function assertDay(context: ItineraryContext, dayId: string) {
  const [day] = await db.select().from(packageDays).where(and(eq(packageDays.id, dayId), eq(packageDays.agencyId, context.agencyId))).limit(1);
  if (!day) throw new Error("Itinerary day not found.");
  await assertPackage(context, day.packageId);
  return day;
}

async function assertActivity(context: ItineraryContext, activityId: string) {
  const [activity] = await db.select().from(packageDayActivities).where(and(eq(packageDayActivities.id, activityId), eq(packageDayActivities.agencyId, context.agencyId))).limit(1);
  if (!activity) throw new Error("Activity not found.");
  await assertDay(context, activity.packageDayId);
  return activity;
}

async function assertStay(context: ItineraryContext, stayId: string) {
  const [stay] = await db.select().from(stays).where(and(eq(stays.id, stayId), eq(stays.agencyId, context.agencyId))).limit(1);
  if (!stay) throw new Error("Stay not found.");
  await assertDay(context, stay.packageDayId);
  return stay;
}

async function readDayBlocks(context: ItineraryContext, dayId: string) {
  const [activities, stay, food, transport, notes] = await Promise.all([
    db.select().from(packageDayActivities).where(and(eq(packageDayActivities.agencyId, context.agencyId), eq(packageDayActivities.packageDayId, dayId))).orderBy(asc(packageDayActivities.sortOrder), asc(packageDayActivities.createdAt)),
    db.select().from(stays).where(and(eq(stays.agencyId, context.agencyId), eq(stays.packageDayId, dayId))).limit(1),
    db.select().from(foods).where(and(eq(foods.agencyId, context.agencyId), eq(foods.packageDayId, dayId))).limit(1),
    db.select({ id: transports.id, agencyId: transports.agencyId, packageDayId: transports.packageDayId, pickupLocation: transports.pickupLocation, dropLocation: transports.dropLocation, vehicleCategoryId: transports.vehicleCategoryId, distance: transports.distance, approxTravelTime: transports.approxTravelTime, createdAt: transports.createdAt, updatedAt: transports.updatedAt, vehicleCategoryName: vehicleCategories.name }).from(transports).leftJoin(vehicleCategories, and(eq(transports.vehicleCategoryId, vehicleCategories.id), eq(vehicleCategories.agencyId, context.agencyId))).where(and(eq(transports.agencyId, context.agencyId), eq(transports.packageDayId, dayId))).limit(1),
    db.select().from(notesTable).where(and(eq(notesTable.agencyId, context.agencyId), eq(notesTable.packageDayId, dayId))).limit(1)
  ]);
  return { activities, stay: stay[0] ?? null, food: food[0] ?? null, transport: transport[0] ?? null, notes: notes[0] ?? null };
}

export async function getPackageItinerary(context: ItineraryContext, packageId: string) {
  const pkg = await assertPackage(context, packageId);
  const dayRows = await db.select().from(packageDays).where(and(eq(packageDays.packageId, packageId), eq(packageDays.agencyId, context.agencyId))).orderBy(asc(packageDays.sortOrder), asc(packageDays.dayNumber));
  const days = await Promise.all(dayRows.map(async (day) => ({ ...day, ...(await readDayBlocks(context, day.id)) }))) as ItineraryDayDetail[];
  return { package: pkg, days };
}

export async function addPackageDay(context: ItineraryContext, packageId: string, data: AddPackageDayInput) {
  await assertPackage(context, packageId);
  const [meta] = await db.select({ total: count(packageDays.id), maxSort: sql<number>`coalesce(max(${packageDays.sortOrder}), -1)` }).from(packageDays).where(and(eq(packageDays.agencyId, context.agencyId), eq(packageDays.packageId, packageId)));
  const next = Number(meta?.total ?? 0) + 1;
  if (next > ITINERARY_MAX_DAYS) throw new Error(`A package can have up to ${ITINERARY_MAX_DAYS} days.`);
  const [day] = await db.insert(packageDays).values({
    agencyId: context.agencyId,
    packageId,
    dayNumber: next,
    title: data.title || `Day ${next}`,
    city: clean(data.city),
    location: clean(data.location),
    route: clean(data.route),
    startTime: clean(data.startTime),
    endTime: clean(data.endTime),
    description: clean(data.description),
    images: data.images ?? [],
    videos: data.videos ?? [],
    sortOrder: Number(meta?.maxSort ?? -1) + 1
  }).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.DAY_CREATED, entityType: "Itinerary", entityId: day.id, newValues: day });
  return day;
}

export async function updatePackageDay(context: ItineraryContext, dayId: string, data: UpdatePackageDayInput) {
  const old = await assertDay(context, dayId);
  const [day] = await db.update(packageDays).set({
    title: data.title ?? old.title,
    city: data.city === undefined ? old.city : clean(data.city),
    location: data.location === undefined ? old.location : clean(data.location),
    route: data.route === undefined ? old.route : clean(data.route),
    startTime: data.startTime === undefined ? old.startTime : clean(data.startTime),
    endTime: data.endTime === undefined ? old.endTime : clean(data.endTime),
    description: data.description === undefined ? old.description : clean(data.description),
    images: data.images ?? old.images ?? [],
    videos: data.videos ?? old.videos ?? [],
    updatedAt: new Date()
  }).where(and(eq(packageDays.id, dayId), eq(packageDays.agencyId, context.agencyId))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.DAY_UPDATED, entityType: "Itinerary", entityId: dayId, oldValues: old, newValues: day });
  return day;
}

async function renumberPackageDays(tx: any, context: ItineraryContext, packageId: string) {
  const days = await tx.select().from(packageDays).where(and(eq(packageDays.agencyId, context.agencyId), eq(packageDays.packageId, packageId))).orderBy(asc(packageDays.sortOrder), asc(packageDays.createdAt));
  for (const [index, day] of days.entries()) await tx.update(packageDays).set({ dayNumber: -(index + 1), sortOrder: index }).where(and(eq(packageDays.id, day.id), eq(packageDays.agencyId, context.agencyId)));
  for (const [index, day] of days.entries()) await tx.update(packageDays).set({ dayNumber: index + 1, sortOrder: index, title: day.title || `Day ${index + 1}` }).where(and(eq(packageDays.id, day.id), eq(packageDays.agencyId, context.agencyId)));
}

export async function deletePackageDay(context: ItineraryContext, dayId: string) {
  const old = await assertDay(context, dayId);
  await db.transaction(async (tx) => {
    await tx.delete(packageDays).where(and(eq(packageDays.id, dayId), eq(packageDays.agencyId, context.agencyId)));
    await renumberPackageDays(tx, context, old.packageId);
  });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.DAY_DELETED, entityType: "Itinerary", entityId: dayId, oldValues: old });
}

export async function duplicatePackageDay(context: ItineraryContext, dayId: string) {
  const source = await assertDay(context, dayId);
  const blocks = await readDayBlocks(context, dayId);
  const newDay = await db.transaction(async (tx) => {
    const days = await tx.select().from(packageDays).where(and(eq(packageDays.agencyId, context.agencyId), eq(packageDays.packageId, source.packageId))).orderBy(asc(packageDays.sortOrder), asc(packageDays.createdAt));
    for (const [index, day] of days.entries()) await tx.update(packageDays).set({ dayNumber: -(index + 1), sortOrder: day.sortOrder >= source.sortOrder ? day.sortOrder + 1 : day.sortOrder }).where(eq(packageDays.id, day.id));
    const [copy] = await tx.insert(packageDays).values({ agencyId: context.agencyId, packageId: source.packageId, dayNumber: -(days.length + 1), title: `${source.title} Copy`, city: source.city, location: source.location, route: source.route, startTime: source.startTime, endTime: source.endTime, description: source.description, images: source.images ?? [], videos: source.videos ?? [], sortOrder: source.sortOrder + 1 }).returning();
    if (blocks.activities.length) await tx.insert(packageDayActivities).values(blocks.activities.map((activity) => ({ agencyId: context.agencyId, packageDayId: copy.id, name: activity.name, type: activity.type, startTime: activity.startTime, endTime: activity.endTime, location: activity.location, price: activity.price, description: activity.description, isIncluded: activity.isIncluded, imageUrl: activity.imageUrl, sortOrder: activity.sortOrder })));
    if (blocks.stay) await tx.insert(stays).values({ agencyId: context.agencyId, packageDayId: copy.id, hotelName: blocks.stay.hotelName, hotelCategory: blocks.stay.hotelCategory, roomType: blocks.stay.roomType, checkInTime: blocks.stay.checkInTime, checkOutTime: blocks.stay.checkOutTime, isIncluded: blocks.stay.isIncluded, images: blocks.stay.images ?? [] });
    if (blocks.food) await tx.insert(foods).values({ agencyId: context.agencyId, packageDayId: copy.id, breakfastIncluded: blocks.food.breakfastIncluded, lunchIncluded: blocks.food.lunchIncluded, dinnerIncluded: blocks.food.dinnerIncluded, snacksIncluded: blocks.food.snacksIncluded, customFoodNotes: blocks.food.customFoodNotes });
    if (blocks.transport) await tx.insert(transports).values({ agencyId: context.agencyId, packageDayId: copy.id, pickupLocation: blocks.transport.pickupLocation, dropLocation: blocks.transport.dropLocation, vehicleCategoryId: blocks.transport.vehicleCategoryId, distance: blocks.transport.distance, approxTravelTime: blocks.transport.approxTravelTime });
    if (blocks.notes) await tx.insert(notesTable).values({ agencyId: context.agencyId, packageDayId: copy.id, specialInstructions: blocks.notes.specialInstructions, customerNotes: blocks.notes.customerNotes, internalAdminNotes: blocks.notes.internalAdminNotes });
    await renumberPackageDays(tx, context, source.packageId);
    return copy;
  });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.DAY_DUPLICATED, entityType: "Itinerary", entityId: newDay.id, newValues: { sourceDayId: dayId } });
  return newDay;
}

export async function reorderPackageDays(context: ItineraryContext, packageId: string, orderedDayIds: string[]) {
  await assertPackage(context, packageId);
  await db.transaction(async (tx) => {
    const days = await tx.select({ id: packageDays.id }).from(packageDays).where(and(eq(packageDays.packageId, packageId), eq(packageDays.agencyId, context.agencyId)));
    if (days.length !== orderedDayIds.length || days.some((day) => !orderedDayIds.includes(day.id))) throw new Error("Reorder list must include every package day.");
    for (const [index, id] of orderedDayIds.entries()) await tx.update(packageDays).set({ dayNumber: -(index + 1), sortOrder: index }).where(and(eq(packageDays.id, id), eq(packageDays.agencyId, context.agencyId)));
    for (const [index, id] of orderedDayIds.entries()) await tx.update(packageDays).set({ dayNumber: index + 1, sortOrder: index, updatedAt: new Date() }).where(and(eq(packageDays.id, id), eq(packageDays.agencyId, context.agencyId)));
  });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.DAYS_REORDERED, entityType: "Itinerary", entityId: packageId, newValues: { orderedDayIds } });
}

export async function addActivity(context: ItineraryContext, dayId: string, data: ActivityInput) {
  await assertDay(context, dayId);
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${packageDayActivities.sortOrder}), -1)` }).from(packageDayActivities).where(and(eq(packageDayActivities.agencyId, context.agencyId), eq(packageDayActivities.packageDayId, dayId)));
  const [activity] = await db.insert(packageDayActivities).values({ agencyId: context.agencyId, packageDayId: dayId, name: data.name, type: clean(data.type), startTime: clean(data.startTime), endTime: clean(data.endTime), location: clean(data.location), price: money(data.price), description: clean(data.description), isIncluded: data.isIncluded, imageUrl: clean(data.imageUrl), sortOrder: data.sortOrder ?? Number(max ?? -1) + 1 }).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.ACTIVITY_CREATED, entityType: "Itinerary", entityId: activity.id, newValues: activity });
  return activity;
}

export async function updateActivity(context: ItineraryContext, activityId: string, data: ActivityInput) {
  const old = await assertActivity(context, activityId);
  const [activity] = await db.update(packageDayActivities).set({ name: data.name, type: clean(data.type), startTime: clean(data.startTime), endTime: clean(data.endTime), location: clean(data.location), price: money(data.price), description: clean(data.description), isIncluded: data.isIncluded, imageUrl: clean(data.imageUrl), sortOrder: data.sortOrder ?? old.sortOrder, updatedAt: new Date() }).where(and(eq(packageDayActivities.id, activityId), eq(packageDayActivities.agencyId, context.agencyId))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.ACTIVITY_UPDATED, entityType: "Itinerary", entityId: activityId, oldValues: old, newValues: activity });
  return activity;
}

export async function deleteActivity(context: ItineraryContext, activityId: string) {
  const old = await assertActivity(context, activityId);
  await db.delete(packageDayActivities).where(and(eq(packageDayActivities.id, activityId), eq(packageDayActivities.agencyId, context.agencyId)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.ACTIVITY_DELETED, entityType: "Itinerary", entityId: activityId, oldValues: old });
}

export async function reorderActivities(context: ItineraryContext, dayId: string, orderedActivityIds: string[]) {
  await assertDay(context, dayId);
  for (const [index, id] of orderedActivityIds.entries()) await db.update(packageDayActivities).set({ sortOrder: index, updatedAt: new Date() }).where(and(eq(packageDayActivities.id, id), eq(packageDayActivities.packageDayId, dayId), eq(packageDayActivities.agencyId, context.agencyId)));
}

export async function upsertStay(context: ItineraryContext, dayId: string, data: StayInput) {
  await assertDay(context, dayId);
  const values = { agencyId: context.agencyId, packageDayId: dayId, hotelName: data.hotelName || "Hotel details", hotelCategory: clean(data.hotelCategory), roomType: clean(data.roomType), checkInTime: clean(data.checkInTime), checkOutTime: clean(data.checkOutTime), isIncluded: data.isIncluded, images: data.images ?? [], updatedAt: new Date() };
  const [stay] = await db.insert(stays).values(values).onConflictDoUpdate({ target: stays.packageDayId, set: values }).returning() as any[];
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.STAY_UPDATED, entityType: "Itinerary", entityId: stay.id, newValues: stay });
  return stay;
}

export async function deleteStay(context: ItineraryContext, stayId: string) {
  const old = await assertStay(context, stayId);
  await db.delete(stays).where(and(eq(stays.id, stayId), eq(stays.agencyId, context.agencyId)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.STAY_UPDATED, entityType: "Itinerary", entityId: stayId, oldValues: old });
}

export async function upsertFood(context: ItineraryContext, dayId: string, data: FoodInput) {
  await assertDay(context, dayId);
  const values = { agencyId: context.agencyId, packageDayId: dayId, breakfastIncluded: data.breakfastIncluded, lunchIncluded: data.lunchIncluded, dinnerIncluded: data.dinnerIncluded, snacksIncluded: data.snacksIncluded, customFoodNotes: clean(data.customFoodNotes), updatedAt: new Date() };
  const [food] = await db.insert(foods).values(values).onConflictDoUpdate({ target: foods.packageDayId, set: values }).returning() as any[];
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.FOOD_UPDATED, entityType: "Itinerary", entityId: food.id, newValues: food });
  return food;
}

export async function upsertTransport(context: ItineraryContext, dayId: string, data: TransportInput) {
  await assertDay(context, dayId);
  if (data.vehicleCategoryId) {
    const [vehicle] = await db.select({ id: vehicleCategories.id }).from(vehicleCategories).where(and(eq(vehicleCategories.id, data.vehicleCategoryId), eq(vehicleCategories.agencyId, context.agencyId))).limit(1);
    if (!vehicle) throw new Error("Vehicle category not found.");
  }
  const values = { agencyId: context.agencyId, packageDayId: dayId, pickupLocation: clean(data.pickupLocation), dropLocation: clean(data.dropLocation), vehicleCategoryId: data.vehicleCategoryId ?? null, distance: distance(data.distance), approxTravelTime: clean(data.approxTravelTime), updatedAt: new Date() };
  const [transport] = await db.insert(transports).values(values).onConflictDoUpdate({ target: transports.packageDayId, set: values }).returning() as any[];
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.TRANSPORT_UPDATED, entityType: "Itinerary", entityId: transport.id, newValues: transport });
  return transport;
}

export async function upsertNotes(context: ItineraryContext, dayId: string, data: NotesInput) {
  await assertDay(context, dayId);
  const values = { agencyId: context.agencyId, packageDayId: dayId, specialInstructions: clean(data.specialInstructions), customerNotes: clean(data.customerNotes), internalAdminNotes: clean(data.internalAdminNotes), updatedAt: new Date() };
  const [notes] = await db.insert(notesTable).values(values).onConflictDoUpdate({ target: notesTable.packageDayId, set: values }).returning() as any[];
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.NOTES_UPDATED, entityType: "Itinerary", entityId: notes.id, newValues: notes });
  return notes;
}

export async function getVehicleCategoryOptions(context: ItineraryContext) {
  return db.select({ id: vehicleCategories.id, name: vehicleCategories.name, vehicleType: vehicleCategories.vehicleType, seatingCapacity: vehicleCategories.seatingCapacity }).from(vehicleCategories).where(and(eq(vehicleCategories.agencyId, context.agencyId), eq(vehicleCategories.isActive, true))).orderBy(asc(vehicleCategories.name));
}

export async function getItineraryPackageOptions(context: ItineraryContext) {
  return db.select({ id: packages.id, title: packages.title }).from(packages).where(and(eq(packages.agencyId, context.agencyId), isNull(packages.deletedAt))).orderBy(asc(packages.title));
}

function templateData(days: ItineraryDayDetail[]) {
  return { days: days.map(({ activities, stay, food, transport, notes, ...day }) => ({ day, activities, stay, food, transport, notes })) };
}

export async function listItineraryTemplates(context: ItineraryContext) {
  return db.select({ id: itineraryTemplates.id, name: itineraryTemplates.name, description: itineraryTemplates.description, sourcePackageId: itineraryTemplates.sourcePackageId, sourcePackageTitle: packages.title, data: itineraryTemplates.data, createdAt: itineraryTemplates.createdAt }).from(itineraryTemplates).leftJoin(packages, and(eq(itineraryTemplates.sourcePackageId, packages.id), eq(packages.agencyId, context.agencyId))).where(eq(itineraryTemplates.agencyId, context.agencyId)).orderBy(asc(itineraryTemplates.name));
}

export async function getItineraryTemplate(context: ItineraryContext, templateId: string) {
  const [template] = await db.select().from(itineraryTemplates).where(and(eq(itineraryTemplates.id, templateId), eq(itineraryTemplates.agencyId, context.agencyId))).limit(1);
  return template ?? null;
}

export async function saveItineraryAsTemplate(context: ItineraryContext, packageId: string, data: SaveItineraryTemplateInput) {
  const itinerary = await getPackageItinerary(context, packageId);
  const [template] = await db.insert(itineraryTemplates).values({ agencyId: context.agencyId, name: data.name, description: clean(data.description), sourcePackageId: packageId, data: templateData(itinerary.days) }).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.TEMPLATE_CREATED, entityType: "Itinerary", entityId: template.id, newValues: template });
  return template;
}

export async function applyItineraryTemplate(context: ItineraryContext, templateId: string, packageId: string, mode: "append" | "replace") {
  await assertPackage(context, packageId);
  const template = await getItineraryTemplate(context, templateId);
  if (!template) throw new Error("Template not found.");
  const rows = Array.isArray((template.data as { days?: unknown[] }).days) ? (template.data as { days: Array<Record<string, any>> }).days : [];
  await db.transaction(async (tx) => {
    if (mode === "replace") await tx.delete(packageDays).where(and(eq(packageDays.agencyId, context.agencyId), eq(packageDays.packageId, packageId)));
    const [meta] = await tx.select({ total: count(packageDays.id), maxSort: sql<number>`coalesce(max(${packageDays.sortOrder}), -1)` }).from(packageDays).where(and(eq(packageDays.agencyId, context.agencyId), eq(packageDays.packageId, packageId)));
    let dayNumber = Number(meta?.total ?? 0);
    let sortOrder = Number(meta?.maxSort ?? -1);
    for (const row of rows) {
      dayNumber += 1;
      sortOrder += 1;
      const source = row.day ?? {};
      const [day] = await tx.insert(packageDays).values({ agencyId: context.agencyId, packageId, dayNumber, title: source.title ?? `Day ${dayNumber}`, city: source.city ?? null, location: source.location ?? null, route: source.route ?? null, startTime: source.startTime ?? null, endTime: source.endTime ?? null, description: source.description ?? null, images: source.images ?? [], videos: source.videos ?? [], sortOrder }).returning();
      const activities = Array.isArray(row.activities) ? row.activities : [];
      if (activities.length) await tx.insert(packageDayActivities).values(activities.map((activity) => ({ agencyId: context.agencyId, packageDayId: day.id, name: activity.name ?? "Activity", type: activity.type ?? null, startTime: activity.startTime ?? null, endTime: activity.endTime ?? null, location: activity.location ?? null, price: activity.price ?? null, description: activity.description ?? null, isIncluded: activity.isIncluded ?? true, imageUrl: activity.imageUrl ?? null, sortOrder: activity.sortOrder ?? 0 })));
      if (row.stay) await tx.insert(stays).values({ agencyId: context.agencyId, packageDayId: day.id, hotelName: row.stay.hotelName ?? "Hotel details", hotelCategory: row.stay.hotelCategory ?? null, roomType: row.stay.roomType ?? null, checkInTime: row.stay.checkInTime ?? null, checkOutTime: row.stay.checkOutTime ?? null, isIncluded: row.stay.isIncluded ?? true, images: row.stay.images ?? [] });
      if (row.food) await tx.insert(foods).values({ agencyId: context.agencyId, packageDayId: day.id, breakfastIncluded: row.food.breakfastIncluded ?? false, lunchIncluded: row.food.lunchIncluded ?? false, dinnerIncluded: row.food.dinnerIncluded ?? false, snacksIncluded: row.food.snacksIncluded ?? false, customFoodNotes: row.food.customFoodNotes ?? null });
      if (row.transport) await tx.insert(transports).values({ agencyId: context.agencyId, packageDayId: day.id, pickupLocation: row.transport.pickupLocation ?? null, dropLocation: row.transport.dropLocation ?? null, vehicleCategoryId: null, distance: row.transport.distance ?? null, approxTravelTime: row.transport.approxTravelTime ?? null });
      if (row.notes) await tx.insert(notesTable).values({ agencyId: context.agencyId, packageDayId: day.id, specialInstructions: row.notes.specialInstructions ?? null, customerNotes: row.notes.customerNotes ?? null, internalAdminNotes: row.notes.internalAdminNotes ?? null });
    }
  });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.TEMPLATE_APPLIED, entityType: "Itinerary", entityId: packageId, newValues: { templateId, mode } });
}

export async function deleteItineraryTemplate(context: ItineraryContext, templateId: string) {
  const template = await getItineraryTemplate(context, templateId);
  if (!template) throw new Error("Template not found.");
  await db.delete(itineraryTemplates).where(and(eq(itineraryTemplates.id, templateId), eq(itineraryTemplates.agencyId, context.agencyId)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: ITINERARY_AUDIT_EVENTS.TEMPLATE_DELETED, entityType: "Itinerary", entityId: templateId, oldValues: template });
}

export async function getItinerarySummary(context: ItineraryContext, packageId: string) {
  const itinerary = await getPackageItinerary(context, packageId);
  const activities = itinerary.days.flatMap((day) => day.activities);
  const cities = Array.from(new Set(itinerary.days.map((day) => day.city).filter(Boolean))) as string[];
  const warnings = validateItineraryCompletenessFromDays(itinerary.days);
  return {
    totalDays: itinerary.days.length,
    activitiesCount: activities.length,
    hotelNightsCount: itinerary.days.filter((day) => day.stay).length,
    citiesCovered: cities,
    optionalActivitiesTotal: activities.filter((activity) => !activity.isIncluded).reduce((sum, activity) => sum + Number(activity.price ?? 0), 0),
    warnings
  };
}

function validateItineraryCompletenessFromDays(days: ItineraryDayDetail[]) {
  const warnings: string[] = [];
  if (!days.length) warnings.push("Start building this package itinerary by adding Day 1.");
  for (const day of days) {
    if (!day.activities.length) warnings.push(`Day ${day.dayNumber} has no activities.`);
    if (!day.city) warnings.push(`Day ${day.dayNumber} is missing city.`);
    if (!day.transport) warnings.push(`Day ${day.dayNumber} has no transport details.`);
  }
  return warnings;
}

export async function validateItineraryCompleteness(context: ItineraryContext, packageId: string) {
  const itinerary = await getPackageItinerary(context, packageId);
  return validateItineraryCompletenessFromDays(itinerary.days);
}
