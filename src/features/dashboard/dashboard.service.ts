import { and, asc, count, desc, eq, gte, inArray, isNull, lte, or, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import {
  bookingCustomizations,
  bookings,
  customers,
  drivers,
  driverExpenses,
  fastagAccounts,
  leads,
  packages,
  payments,
  users,
  vehicles
} from "@/db/schema";
import type { users as usersTable } from "@/db/schema";
import type { DashboardContext, DashboardDateRange, DashboardPermissions, DashboardStats } from "./dashboard.types";

type UserRole = typeof usersTable.$inferSelect.userRole;
type SearchParams = Record<string, string | string[] | undefined>;

const zeroStats: DashboardStats = {
  totalCustomers: 0,
  totalLeads: 0,
  totalBookings: 0,
  totalPackages: 0,
  publishedPackages: 0,
  draftPackages: 0,
  pendingBookings: 0,
  confirmedBookings: 0,
  completedTrips: 0,
  cancelledTrips: 0,
  totalSales: 0,
  monthlyRevenue: 0,
  pendingPayments: 0,
  driverExpenses: 0,
  netProfit: 0,
  fastagBalance: 0,
  activeVehicles: 0,
  availableDrivers: 0,
  vehiclesOnTripToday: 0,
  driversOnTripToday: 0,
  upcomingTrips: 0,
  pendingCustomizations: 0,
  pendingExpenseApprovals: 0
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function money(value: unknown) {
  return Number(value ?? 0);
}

function isAdmin(context: Pick<DashboardContext, "userRole" | "permissions">) {
  return context.userRole === "AGENCY_ADMIN" || context.permissions.includes("*");
}

export function hasDashboardPermission(context: Pick<DashboardContext, "userRole" | "permissions">, permission: string) {
  return isAdmin(context) || context.permissions.includes(permission);
}

export function getDashboardPermissions(context: Pick<DashboardContext, "userRole" | "permissions">): DashboardPermissions {
  return {
    canViewCustomers: hasDashboardPermission(context, "customer.view"),
    canViewLeads: hasDashboardPermission(context, "lead.view"),
    canViewBookings: hasDashboardPermission(context, "booking.view"),
    canViewPayments: hasDashboardPermission(context, "payment.view"),
    canViewExpenses: hasDashboardPermission(context, "expense.view"),
    canViewVehicles: hasDashboardPermission(context, "vehicle.view"),
    canViewDrivers: hasDashboardPermission(context, "driver.view"),
    canViewPackages: hasDashboardPermission(context, "package.view"),
    canViewReports: hasDashboardPermission(context, "report.view"),
    quickActionPermissions: context.permissions
  };
}

export function getDashboardDateRange(searchParams: SearchParams): DashboardDateRange {
  const now = new Date();
  const range = first(searchParams.range) ?? "this_month";
  const key = ["today", "last_7_days", "last_30_days", "this_month", "last_month", "this_year", "custom"].includes(range) ? range : "this_month";

  if (key === "today") return { key, from: startOfDay(now), to: endOfDay(now) };
  if (key === "last_7_days") return { key, from: startOfDay(addDays(now, -6)), to: endOfDay(now) };
  if (key === "last_30_days") return { key, from: startOfDay(addDays(now, -29)), to: endOfDay(now) };
  if (key === "last_month") {
    const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const to = new Date(now.getFullYear(), now.getMonth(), 0);
    return { key, from: startOfDay(from), to: endOfDay(to) };
  }
  if (key === "this_year") return { key, from: startOfDay(new Date(now.getFullYear(), 0, 1)), to: endOfDay(now) };
  if (key === "custom") {
    const fromValue = first(searchParams.from);
    const toValue = first(searchParams.to);
    return {
      key,
      from: fromValue ? startOfDay(new Date(fromValue)) : startOfDay(new Date(now.getFullYear(), now.getMonth(), 1)),
      to: toValue ? endOfDay(new Date(toValue)) : endOfDay(now)
    };
  }
  return { key: "this_month", from: startOfDay(new Date(now.getFullYear(), now.getMonth(), 1)), to: endOfDay(now) };
}

export async function getAgencyDashboardStats(context: DashboardContext): Promise<DashboardStats> {
  const { agencyId, dateRange } = context;
  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());
  const canViewTripResources = hasDashboardPermission(context, "booking.view") && (hasDashboardPermission(context, "vehicle.view") || hasDashboardPermission(context, "driver.view"));
  const [customerCount, leadCount, bookingCount, packageCount, paymentTotals, expenseTotals, fastagTotals, vehicleCount, driverCount, todayTripResourceCount, customizationCount, expenseApprovalCount] = await Promise.all([
    hasDashboardPermission(context, "customer.view") ? db.select({ value: count(customers.id) }).from(customers).where(and(eq(customers.agencyId, agencyId), isNull(customers.deletedAt))) : [{ value: 0 }],
    hasDashboardPermission(context, "lead.view") ? db.select({ value: count(leads.id) }).from(leads).where(and(eq(leads.agencyId, agencyId), isNull(leads.deletedAt))) : [{ value: 0 }],
    hasDashboardPermission(context, "booking.view")
      ? db
          .select({
            total: count(bookings.id),
            pending: sql<number>`sum(case when ${bookings.bookingStatus} in ('INQUIRY_RECEIVED','UNDER_DISCUSSION','QUOTATION_SENT') then 1 else 0 end)`,
            confirmed: sql<number>`sum(case when ${bookings.bookingStatus} in ('CONFIRMED','ADVANCE_PAID','FULLY_PAID','ASSIGNED') then 1 else 0 end)`,
            completed: sql<number>`sum(case when ${bookings.bookingStatus} = 'COMPLETED' then 1 else 0 end)`,
            cancelled: sql<number>`sum(case when ${bookings.bookingStatus} = 'CANCELLED' then 1 else 0 end)`,
            upcoming: sql<number>`sum(case when ${bookings.travelDate} >= now() and ${bookings.bookingStatus} in ('CONFIRMED','ADVANCE_PAID','FULLY_PAID','ASSIGNED') then 1 else 0 end)`
          })
          .from(bookings)
          .where(and(eq(bookings.agencyId, agencyId), isNull(bookings.deletedAt)))
      : [{ total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0, upcoming: 0 }],
    hasDashboardPermission(context, "package.view")
      ? db
          .select({
            total: count(packages.id),
            published: sql<number>`sum(case when ${packages.status} = 'PUBLISHED' then 1 else 0 end)`,
            draft: sql<number>`sum(case when ${packages.status} = 'DRAFT' then 1 else 0 end)`
          })
          .from(packages)
          .where(and(eq(packages.agencyId, agencyId), isNull(packages.deletedAt)))
      : [{ total: 0, published: 0, draft: 0 }],
    hasDashboardPermission(context, "payment.view")
      ? db
          .select({
            totalSales: sql<string>`coalesce(sum(case when ${payments.status} = 'PAID' then ${payments.amount} else 0 end), 0)`,
            monthlyRevenue: sql<string>`coalesce(sum(case when ${payments.status} = 'PAID' and ${payments.paymentDate} >= ${dateRange.from} and ${payments.paymentDate} <= ${dateRange.to} then ${payments.amount} else 0 end), 0)`,
            pendingPayments: sql<string>`coalesce(sum(case when ${payments.status} in ('PENDING','PARTIAL') then ${payments.amount} else 0 end), 0)`
          })
          .from(payments)
          .where(eq(payments.agencyId, agencyId))
      : [{ totalSales: "0", monthlyRevenue: "0", pendingPayments: "0" }],
    hasDashboardPermission(context, "expense.view")
      ? db.select({ total: sql<string>`coalesce(sum(case when ${driverExpenses.status} = 'APPROVED' then ${driverExpenses.amount} else 0 end), 0)` }).from(driverExpenses).where(and(eq(driverExpenses.agencyId, agencyId), gte(driverExpenses.dateTime, dateRange.from), lte(driverExpenses.dateTime, dateRange.to)))
      : [{ total: "0" }],
    hasDashboardPermission(context, "fastag.view") ? db.select({ total: sql<string>`coalesce(sum(${fastagAccounts.currentBalance}), 0)` }).from(fastagAccounts).where(and(eq(fastagAccounts.agencyId, agencyId), eq(fastagAccounts.isActive, true))) : [{ total: "0" }],
    hasDashboardPermission(context, "vehicle.view") ? db.select({ value: count(vehicles.id) }).from(vehicles).where(and(eq(vehicles.agencyId, agencyId), eq(vehicles.status, "AVAILABLE"), isNull(vehicles.deletedAt))) : [{ value: 0 }],
    hasDashboardPermission(context, "driver.view") ? db.select({ value: count(drivers.id) }).from(drivers).where(and(eq(drivers.agencyId, agencyId), eq(drivers.status, "AVAILABLE"), isNull(drivers.deletedAt))) : [{ value: 0 }],
    canViewTripResources
      ? db
          .select({
            vehiclesOnTripToday: sql<number>`count(distinct case when ${bookings.assignedVehicleId} is not null then ${bookings.assignedVehicleId} end)`,
            driversOnTripToday: sql<number>`count(distinct case when ${bookings.assignedDriverId} is not null then ${bookings.assignedDriverId} end)`
          })
          .from(bookings)
          .where(
            and(
              eq(bookings.agencyId, agencyId),
              isNull(bookings.deletedAt),
              lte(bookings.travelDate, todayEnd),
              gte(sql`coalesce(${bookings.returnDate}, ${bookings.travelDate})`, todayStart),
              inArray(bookings.bookingStatus, ["CONFIRMED", "ADVANCE_PAID", "FULLY_PAID", "ASSIGNED", "ONGOING"]),
              inArray(bookings.tripStatus, ["NOT_STARTED", "ON_THE_WAY", "PICKED_UP_CUSTOMER", "REACHED_DESTINATION", "DAY_COMPLETED"])
            )
          )
      : [{ vehiclesOnTripToday: 0, driversOnTripToday: 0 }],
    hasDashboardPermission(context, "booking.view") ? db.select({ value: count(bookingCustomizations.id) }).from(bookingCustomizations).where(and(eq(bookingCustomizations.agencyId, agencyId), eq(bookingCustomizations.status, "PENDING"))) : [{ value: 0 }],
    hasDashboardPermission(context, "expense.view") ? db.select({ value: count(driverExpenses.id) }).from(driverExpenses).where(and(eq(driverExpenses.agencyId, agencyId), eq(driverExpenses.status, "PENDING"))) : [{ value: 0 }]
  ]);

  const booking = bookingCount[0];
  const packageStats = packageCount[0];
  const payment = paymentTotals[0];
  const expense = money(expenseTotals[0]?.total);
  const revenue = money(payment?.monthlyRevenue);

  return {
    totalCustomers: Number(customerCount[0]?.value ?? 0),
    totalLeads: Number(leadCount[0]?.value ?? 0),
    totalBookings: Number(booking?.total ?? 0),
    totalPackages: Number(packageStats?.total ?? 0),
    publishedPackages: Number(packageStats?.published ?? 0),
    draftPackages: Number(packageStats?.draft ?? 0),
    pendingBookings: Number(booking?.pending ?? 0),
    confirmedBookings: Number(booking?.confirmed ?? 0),
    completedTrips: Number(booking?.completed ?? 0),
    cancelledTrips: Number(booking?.cancelled ?? 0),
    totalSales: money(payment?.totalSales),
    monthlyRevenue: revenue,
    pendingPayments: money(payment?.pendingPayments),
    driverExpenses: expense,
    netProfit: revenue - expense,
    fastagBalance: money(fastagTotals[0]?.total),
    activeVehicles: Number(vehicleCount[0]?.value ?? 0),
    availableDrivers: Number(driverCount[0]?.value ?? 0),
    vehiclesOnTripToday: hasDashboardPermission(context, "vehicle.view") ? Number(todayTripResourceCount[0]?.vehiclesOnTripToday ?? 0) : 0,
    driversOnTripToday: hasDashboardPermission(context, "driver.view") ? Number(todayTripResourceCount[0]?.driversOnTripToday ?? 0) : 0,
    upcomingTrips: Number(booking?.upcoming ?? 0),
    pendingCustomizations: Number(customizationCount[0]?.value ?? 0),
    pendingExpenseApprovals: Number(expenseApprovalCount[0]?.value ?? 0)
  };
}

export async function getRevenueChartData(context: DashboardContext) {
  if (!hasDashboardPermission(context, "payment.view")) return [];
  return db
    .select({ month: sql<string>`date_format(min(${payments.paymentDate}), '%b %Y')`, value: sql<string>`coalesce(sum(${payments.amount}), 0)` })
    .from(payments)
    .where(and(eq(payments.agencyId, context.agencyId), eq(payments.status, "PAID"), gte(payments.paymentDate, context.dateRange.from), lte(payments.paymentDate, context.dateRange.to)))
    .groupBy(sql`date_format(${payments.paymentDate}, '%Y-%m')`)
    .orderBy(sql`date_format(${payments.paymentDate}, '%Y-%m')`)
    .then((rows) => rows.map((row) => ({ month: row.month, value: money(row.value) })));
}

export async function getBookingStatusChartData(context: DashboardContext) {
  if (!hasDashboardPermission(context, "booking.view")) return [];
  return db.select({ name: bookings.bookingStatus, value: count(bookings.id) }).from(bookings).where(and(eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt), gte(bookings.createdAt, context.dateRange.from), lte(bookings.createdAt, context.dateRange.to))).groupBy(bookings.bookingStatus);
}

export async function getLeadSourceChartData(context: DashboardContext) {
  if (!hasDashboardPermission(context, "lead.view")) return [];
  return db.select({ name: leads.source, value: count(leads.id) }).from(leads).where(and(eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt), gte(leads.createdAt, context.dateRange.from), lte(leads.createdAt, context.dateRange.to))).groupBy(leads.source);
}

export async function getPackageSalesChartData(context: DashboardContext) {
  if (!hasDashboardPermission(context, "booking.view")) return [];
  return db
    .select({ name: packages.title, value: sql<string>`coalesce(sum(${bookings.bookingAmount}), 0)` })
    .from(bookings)
    .leftJoin(packages, eq(bookings.packageId, packages.id))
    .where(and(eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt), gte(bookings.createdAt, context.dateRange.from), lte(bookings.createdAt, context.dateRange.to)))
    .groupBy(packages.title)
    .orderBy(desc(sql`coalesce(sum(${bookings.bookingAmount}), 0)`))
    .limit(8)
    .then((rows) => rows.map((row) => ({ name: row.name ?? "Custom booking", value: money(row.value) })));
}

export async function getCustomerGrowthChartData(context: DashboardContext) {
  if (!hasDashboardPermission(context, "customer.view")) return [];
  return db.select({ month: sql<string>`date_format(min(${customers.createdAt}), '%b %Y')`, value: count(customers.id) }).from(customers).where(and(eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt), gte(customers.createdAt, context.dateRange.from), lte(customers.createdAt, context.dateRange.to))).groupBy(sql`date_format(${customers.createdAt}, '%Y-%m')`).orderBy(sql`date_format(${customers.createdAt}, '%Y-%m')`);
}

export async function getDriverExpenseChartData(context: DashboardContext) {
  if (!hasDashboardPermission(context, "expense.view")) return [];
  return db.select({ month: sql<string>`date_format(min(${driverExpenses.dateTime}), '%b %Y')`, value: sql<string>`coalesce(sum(${driverExpenses.amount}), 0)` }).from(driverExpenses).where(and(eq(driverExpenses.agencyId, context.agencyId), eq(driverExpenses.status, "APPROVED"), gte(driverExpenses.dateTime, context.dateRange.from), lte(driverExpenses.dateTime, context.dateRange.to))).groupBy(sql`date_format(${driverExpenses.dateTime}, '%Y-%m')`).orderBy(sql`date_format(${driverExpenses.dateTime}, '%Y-%m')`).then((rows) => rows.map((row) => ({ month: row.month, value: money(row.value) })));
}

export async function getProfitLossChartData(context: DashboardContext) {
  const [revenue, expenses] = await Promise.all([getRevenueChartData(context), getDriverExpenseChartData(context)]);
  const months = Array.from(new Set([...revenue.map((row) => row.month), ...expenses.map((row) => row.month)]));
  return months.map((month) => {
    const income = revenue.find((row) => row.month === month)?.value ?? 0;
    const expense = expenses.find((row) => row.month === month)?.value ?? 0;
    return { month, revenue: income, expenses: expense, profit: income - expense };
  });
}

export async function getUpcomingTrips(context: DashboardContext) {
  if (!hasDashboardPermission(context, "booking.view")) return [];
  return db
    .select({
      id: bookings.id,
      bookingNumber: bookings.bookingNumber,
      customerName: customers.name,
      packageTitle: packages.title,
      travelDate: bookings.travelDate,
      driverName: drivers.name,
      vehicleName: vehicles.name,
      vehicleNumber: vehicles.number,
      bookingStatus: bookings.bookingStatus
    })
    .from(bookings)
    .innerJoin(customers, eq(bookings.customerId, customers.id))
    .leftJoin(packages, eq(bookings.packageId, packages.id))
    .leftJoin(drivers, eq(bookings.assignedDriverId, drivers.id))
    .leftJoin(vehicles, eq(bookings.assignedVehicleId, vehicles.id))
    .where(and(eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt), gte(bookings.travelDate, startOfDay(new Date())), inArray(bookings.bookingStatus, ["CONFIRMED", "ADVANCE_PAID", "FULLY_PAID", "ASSIGNED"])))
    .orderBy(asc(bookings.travelDate))
    .limit(8);
}

export async function getRecentBookings(context: DashboardContext) {
  if (!hasDashboardPermission(context, "booking.view")) return [];
  return db
    .select({ id: bookings.id, bookingNumber: bookings.bookingNumber, customerName: customers.name, packageTitle: packages.title, amount: bookings.bookingAmount, status: bookings.bookingStatus, createdAt: bookings.createdAt })
    .from(bookings)
    .innerJoin(customers, eq(bookings.customerId, customers.id))
    .leftJoin(packages, eq(bookings.packageId, packages.id))
    .where(and(eq(bookings.agencyId, context.agencyId), isNull(bookings.deletedAt)))
    .orderBy(desc(bookings.createdAt))
    .limit(8);
}

export async function getRecentLeads(context: DashboardContext) {
  if (!hasDashboardPermission(context, "lead.view")) return [];
  return db
    .select({ id: leads.id, name: leads.name, destination: leads.destination, source: leads.source, status: leads.status, followUpDate: leads.followUpDate, assignedStaff: users.name })
    .from(leads)
    .leftJoin(users, eq(leads.assignedStaffId, users.id))
    .where(and(eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt)))
    .orderBy(desc(leads.createdAt))
    .limit(8);
}

export async function getPendingApprovals(context: DashboardContext) {
  const soon = addDays(new Date(), 30);
  const [customizations, expenses, pendingPayments, expiringVehicles, expiringDrivers] = await Promise.all([
    hasDashboardPermission(context, "booking.view") ? db.select({ value: count(bookingCustomizations.id) }).from(bookingCustomizations).where(and(eq(bookingCustomizations.agencyId, context.agencyId), eq(bookingCustomizations.status, "PENDING"))) : [{ value: 0 }],
    hasDashboardPermission(context, "expense.view") ? db.select({ value: count(driverExpenses.id) }).from(driverExpenses).where(and(eq(driverExpenses.agencyId, context.agencyId), eq(driverExpenses.status, "PENDING"))) : [{ value: 0 }],
    hasDashboardPermission(context, "payment.view") ? db.select({ value: count(payments.id) }).from(payments).where(and(eq(payments.agencyId, context.agencyId), inArray(payments.status, ["PENDING", "PARTIAL"]))) : [{ value: 0 }],
    hasDashboardPermission(context, "vehicle.view")
      ? db.select({ value: count(vehicles.id) }).from(vehicles).where(and(eq(vehicles.agencyId, context.agencyId), isNull(vehicles.deletedAt), or(and(gte(vehicles.insuranceExpiry, new Date()), lte(vehicles.insuranceExpiry, soon)), and(gte(vehicles.pollutionExpiry, new Date()), lte(vehicles.pollutionExpiry, soon)), and(gte(vehicles.fitnessExpiry, new Date()), lte(vehicles.fitnessExpiry, soon)), and(gte(vehicles.permitExpiry, new Date()), lte(vehicles.permitExpiry, soon)))))
      : [{ value: 0 }],
    hasDashboardPermission(context, "driver.view") ? db.select({ value: count(drivers.id) }).from(drivers).where(and(eq(drivers.agencyId, context.agencyId), isNull(drivers.deletedAt), gte(drivers.licenseExpiryDate, new Date()), lte(drivers.licenseExpiryDate, soon))) : [{ value: 0 }]
  ]);
  return {
    pendingCustomizations: Number(customizations[0]?.value ?? 0),
    pendingDriverExpenses: Number(expenses[0]?.value ?? 0),
    pendingPayments: Number(pendingPayments[0]?.value ?? 0),
    expiringVehicleDocuments: Number(expiringVehicles[0]?.value ?? 0),
    expiringDriverLicenses: Number(expiringDrivers[0]?.value ?? 0)
  };
}

export async function getVehicleStatusSummary(context: DashboardContext) {
  if (!hasDashboardPermission(context, "vehicle.view")) return [];
  return db.select({ name: vehicles.status, value: count(vehicles.id) }).from(vehicles).where(and(eq(vehicles.agencyId, context.agencyId), isNull(vehicles.deletedAt))).groupBy(vehicles.status);
}

export async function getDriverStatusSummary(context: DashboardContext) {
  if (!hasDashboardPermission(context, "driver.view")) return [];
  return db.select({ name: drivers.status, value: count(drivers.id) }).from(drivers).where(and(eq(drivers.agencyId, context.agencyId), isNull(drivers.deletedAt))).groupBy(drivers.status);
}

async function safe<T>(label: string, fallback: T, fn: () => Promise<T>) {
  try {
    return await fn();
  } catch (error) {
    console.error(`[agency-dashboard] ${label}`, error);
    return fallback;
  }
}

export async function getDashboardData(context: DashboardContext) {
  const [
    stats,
    revenueChart,
    bookingStatusChart,
    leadSourceChart,
    packageSalesChart,
    customerGrowthChart,
    driverExpenseChart,
    profitLossChart,
    upcomingTrips,
    recentBookings,
    recentLeads,
    pendingApprovals,
    vehicleStatus,
    driverStatus
  ] = await Promise.all([
    safe("stats", zeroStats, () => getAgencyDashboardStats(context)),
    safe("revenue", [], () => getRevenueChartData(context)),
    safe("booking-status", [], () => getBookingStatusChartData(context)),
    safe("lead-source", [], () => getLeadSourceChartData(context)),
    safe("package-sales", [], () => getPackageSalesChartData(context)),
    safe("customer-growth", [], () => getCustomerGrowthChartData(context)),
    safe("driver-expense", [], () => getDriverExpenseChartData(context)),
    safe("profit-loss", [], () => getProfitLossChartData(context)),
    safe("upcoming-trips", [], () => getUpcomingTrips(context)),
    safe("recent-bookings", [], () => getRecentBookings(context)),
    safe("recent-leads", [], () => getRecentLeads(context)),
    safe("pending-approvals", { pendingCustomizations: 0, pendingDriverExpenses: 0, pendingPayments: 0, expiringVehicleDocuments: 0, expiringDriverLicenses: 0 }, () => getPendingApprovals(context)),
    safe("vehicle-status", [], () => getVehicleStatusSummary(context)),
    safe("driver-status", [], () => getDriverStatusSummary(context))
  ]);

  return { permissions: getDashboardPermissions(context), stats, revenueChart, bookingStatusChart, leadSourceChart, packageSalesChart, customerGrowthChart, driverExpenseChart, profitLossChart, upcomingTrips, recentBookings, recentLeads, pendingApprovals, vehicleStatus, driverStatus };
}
