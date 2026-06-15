import { and, desc, eq, isNotNull, isNull, or } from "drizzle-orm";
import { db } from "@/db";
import { bookingAssignments, bookings, customItineraries, customers, drivers, packages, users, vehicles } from "@/db/schema";
import type { BookingContext } from "@/features/bookings/bookings.types";

export async function listAssignments(context: BookingContext) {
  return db.select({
    bookingId: bookings.id,
    bookingNumber: bookings.bookingNumber,
    travelDate: bookings.travelDate,
    returnDate: bookings.returnDate,
    pickupLocation: bookings.pickupLocation,
    dropLocation: bookings.dropLocation,
    passengers: bookings.passengers,
    bookingStatus: bookings.bookingStatus,
    tripStatus: bookings.tripStatus,
    assignmentStatus: bookingAssignments.status,
    assignedAt: bookingAssignments.assignedAt,
    changedAt: bookingAssignments.changedAt,
    customerName: customers.name,
    customerMobile: customers.mobile,
    driverName: drivers.name,
    driverMobile: drivers.mobile,
    vehicleName: vehicles.name,
    vehicleNumber: vehicles.number,
    packageTitle: packages.title,
    itineraryTitle: customItineraries.title,
    staffName: users.name
  }).from(bookings)
    .innerJoin(customers, and(eq(bookings.customerId, customers.id), eq(customers.agencyId, context.agencyId)))
    .leftJoin(bookingAssignments, and(eq(bookingAssignments.bookingId, bookings.id), eq(bookingAssignments.agencyId, context.agencyId)))
    .leftJoin(drivers, and(eq(bookings.assignedDriverId, drivers.id), eq(drivers.agencyId, context.agencyId)))
    .leftJoin(vehicles, and(eq(bookings.assignedVehicleId, vehicles.id), eq(vehicles.agencyId, context.agencyId)))
    .leftJoin(packages, and(eq(bookings.packageId, packages.id), eq(packages.agencyId, context.agencyId)))
    .leftJoin(customItineraries, and(eq(bookings.finalItineraryId, customItineraries.id), eq(customItineraries.agencyId, context.agencyId)))
    .leftJoin(users, and(eq(bookings.assignedStaffId, users.id), eq(users.agencyId, context.agencyId)))
    .where(and(eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt), or(isNotNull(bookings.assignedDriverId), isNotNull(bookings.assignedVehicleId), eq(bookingAssignments.agencyId, context.agencyId))!))
    .orderBy(desc(bookings.travelDate), desc(bookings.updatedAt))
    .limit(50);
}
