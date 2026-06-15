import type { LucideIcon } from "lucide-react";
import { Banknote, Bus, CalendarClock, Car, CheckCircle2, CircleDollarSign, ClipboardCheck, Clock3, CreditCard, IndianRupee, PackageCheck, Route, TrendingUp, UserCheck, Users, Wallet } from "lucide-react";

export const DASHBOARD_RANGES = ["today", "last_7_days", "last_30_days", "this_month", "last_month", "this_year", "custom"] as const;

export const BOOKING_BADGE_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  INQUIRY_RECEIVED: "warning",
  UNDER_DISCUSSION: "info",
  QUOTATION_SENT: "info",
  CONFIRMED: "success",
  ADVANCE_PAID: "info",
  FULLY_PAID: "success",
  ASSIGNED: "info",
  ONGOING: "warning",
  COMPLETED: "success",
  CANCELLED: "danger"
};

export const LEAD_BADGE_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  NEW: "info",
  CONTACTED: "info",
  FOLLOW_UP: "warning",
  QUOTATION_SENT: "info",
  CONVERTED: "success",
  LOST: "danger"
};

export const DRIVER_BADGE_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  AVAILABLE: "success",
  ON_TRIP: "info",
  ON_LEAVE: "warning",
  INACTIVE: "neutral"
};

export const VEHICLE_BADGE_TONES: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  AVAILABLE: "success",
  ASSIGNED: "info",
  MAINTENANCE: "warning",
  INACTIVE: "neutral"
};

export const KPI_ICONS: Record<string, LucideIcon> = {
  totalCustomers: Users,
  totalLeads: UserCheck,
  totalBookings: CalendarClock,
  totalPackages: PackageCheck,
  publishedPackages: PackageCheck,
  draftPackages: PackageCheck,
  pendingBookings: Clock3,
  confirmedBookings: CheckCircle2,
  completedTrips: Route,
  cancelledTrips: ClipboardCheck,
  totalSales: IndianRupee,
  monthlyRevenue: TrendingUp,
  pendingPayments: CreditCard,
  driverExpenses: Wallet,
  netProfit: CircleDollarSign,
  fastagBalance: Banknote,
  activeVehicles: Car,
  availableDrivers: Bus,
  vehiclesOnTripToday: Car,
  driversOnTripToday: Bus,
  upcomingTrips: CalendarClock,
  pendingCustomizations: PackageCheck,
  pendingExpenseApprovals: ClipboardCheck
};

export const QUICK_ACTIONS = [
  { label: "Add Customer", href: "/agency/dashboard/customers/new", permission: "customer.create" },
  { label: "Add Lead", href: "/agency/dashboard/leads/new", permission: "lead.create" },
  { label: "Create Booking", href: "/agency/bookings/new", permission: "booking.create" },
  { label: "Create Package", href: "/agency/packages/new", permission: "package.create" },
  { label: "Add Driver", href: "/agency/dashboard/drivers/new", permission: "driver.create" },
  { label: "Add Vehicle", href: "/agency/dashboard/vehicles/new", permission: "vehicle.create" },
  { label: "Generate Report", href: "/agency/dashboard/reports", permission: "report.view" }
];
