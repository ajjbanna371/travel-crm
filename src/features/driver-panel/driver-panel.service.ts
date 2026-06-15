import { and, asc, desc, eq, isNull, or } from "drizzle-orm";
import { db } from "@/db";
import { bookingAssignments, bookings, customItineraries, customers, drivers, notifications, packages, users, vehicles } from "@/db/schema";

export type DriverPanelContext = {
  agencyId: string;
  userId: string;
  userRole: "DRIVER";
};

export async function getDriverDashboard(context: DriverPanelContext) {
  const driver = await getCurrentDriver(context);
  const assignments = await db.select({
    assignmentId: bookingAssignments.id,
    assignmentStatus: bookingAssignments.status,
    assignmentNotes: bookingAssignments.notes,
    bookingId: bookings.id,
    bookingNumber: bookings.bookingNumber,
    travelDate: bookings.travelDate,
    returnDate: bookings.returnDate,
    passengers: bookings.passengers,
    pickupLocation: bookings.pickupLocation,
    dropLocation: bookings.dropLocation,
    bookingStatus: bookings.bookingStatus,
    tripStatus: bookings.tripStatus,
    customerName: customers.name,
    customerMobile: customers.mobile,
    customerWhatsapp: customers.whatsapp,
    packageTitle: packages.title,
    itineraryTitle: customItineraries.title,
    vehicleName: vehicles.name,
    vehicleNumber: vehicles.number
  }).from(bookings)
    .leftJoin(bookingAssignments, and(eq(bookingAssignments.bookingId, bookings.id), eq(bookingAssignments.agencyId, context.agencyId)))
    .innerJoin(customers, and(eq(bookings.customerId, customers.id), eq(customers.agencyId, context.agencyId)))
    .leftJoin(packages, and(eq(bookings.packageId, packages.id), eq(packages.agencyId, context.agencyId)))
    .leftJoin(customItineraries, and(eq(bookings.finalItineraryId, customItineraries.id), eq(customItineraries.agencyId, context.agencyId)))
    .leftJoin(vehicles, and(eq(bookings.assignedVehicleId, vehicles.id), eq(vehicles.agencyId, context.agencyId)))
    .where(and(eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt), or(eq(bookings.assignedDriverId, driver.id), eq(bookingAssignments.driverId, driver.id))!))
    .orderBy(asc(bookings.travelDate), desc(bookingAssignments.updatedAt));

  const notificationRows = await db.select({
    id: notifications.id,
    title: notifications.title,
    message: notifications.message,
    type: notifications.type,
    isRead: notifications.isRead,
    createdAt: notifications.createdAt
  }).from(notifications).where(and(eq(notifications.agencyId, context.agencyId), eq(notifications.userId, context.userId))).orderBy(desc(notifications.createdAt)).limit(10);

  return { driver, assignments, notifications: notificationRows };
}

export async function respondToAssignment(context: DriverPanelContext, bookingId: string, response: "ACCEPTED" | "REJECTED", notes?: string | null) {
  const driver = await getCurrentDriver(context);
  const [assignment] = await db.select({ id: bookingAssignments.id }).from(bookingAssignments)
    .innerJoin(bookings, and(eq(bookingAssignments.bookingId, bookings.id), eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)))
    .where(and(eq(bookingAssignments.agencyId, context.agencyId), eq(bookingAssignments.bookingId, bookingId), eq(bookingAssignments.driverId, driver.id)))
    .limit(1);

  const [booking] = await db.update(bookings).set({
    bookingStatus: response === "ACCEPTED" ? "ASSIGNED" : "CONFIRMED",
    updatedAt: new Date()
  }).where(and(eq(bookings.id, bookingId), eq(bookings.agencyId, context.agencyId), eq(bookings.assignedDriverId, driver.id))).returning({ id: bookings.id, bookingNumber: bookings.bookingNumber, assignedStaffId: bookings.assignedStaffId, assignedVehicleId: bookings.assignedVehicleId });

  if (!booking) throw new Error("Booking assignment is no longer active.");
  const assignmentValues = {
    agencyId: context.agencyId,
    bookingId,
    driverId: driver.id,
    vehicleId: booking.assignedVehicleId,
    status: response,
    changedAt: new Date(),
    notes: clean(notes) ?? (response === "ACCEPTED" ? "Driver accepted assignment." : "Driver rejected assignment."),
    updatedAt: new Date()
  };
  if (assignment) {
    await db.update(bookingAssignments).set(assignmentValues).where(and(eq(bookingAssignments.id, assignment.id), eq(bookingAssignments.agencyId, context.agencyId)));
  } else {
    await db.insert(bookingAssignments).values(assignmentValues);
  }

  await notifyAdmins(context.agencyId, booking.id, booking.bookingNumber, driver.name, response, booking.assignedStaffId);
  return { bookingId: booking.id, response };
}

async function getCurrentDriver(context: DriverPanelContext) {
  const [driver] = await db.select().from(drivers).where(and(eq(drivers.agencyId, context.agencyId), eq(drivers.userId, context.userId), isNull(drivers.deletedAt))).limit(1);
  if (!driver) throw new Error("Driver profile not found for this login.");
  return driver;
}

async function notifyAdmins(agencyId: string, bookingId: string, bookingNumber: string, driverName: string, response: "ACCEPTED" | "REJECTED", assignedStaffId?: string | null) {
  const admins = await db.select({ id: users.id }).from(users).where(and(eq(users.agencyId, agencyId), or(eq(users.userRole, "AGENCY_ADMIN"), eq(users.id, assignedStaffId ?? "")), eq(users.isActive, true), isNull(users.deletedAt)));
  if (!admins.length) return;
  await db.insert(notifications).values(admins.map((admin) => ({
    agencyId,
    userId: admin.id,
    title: `Driver ${response === "ACCEPTED" ? "accepted" : "rejected"} booking`,
    message: `${driverName} ${response === "ACCEPTED" ? "accepted" : "rejected"} ${bookingNumber}.`,
    type: response === "ACCEPTED" ? "SUCCESS" as const : "WARNING" as const,
    metadata: { bookingId, response }
  })));
}

function clean(value?: string | null) {
  return value && value.trim() ? value.trim() : null;
}
