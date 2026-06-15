import type { users } from "@/db/schema";
import type { DASHBOARD_RANGES } from "./dashboard.constants";

type UserRole = typeof users.$inferSelect.userRole;

export type DashboardRangeKey = (typeof DASHBOARD_RANGES)[number];

export type DashboardDateRange = {
  key: DashboardRangeKey;
  from: Date;
  to: Date;
};

export type DashboardContext = {
  agencyId: string;
  userId: string;
  userRole: UserRole;
  permissions: string[];
  dateRange: DashboardDateRange;
};

export type DashboardStats = {
  totalCustomers: number;
  totalLeads: number;
  totalBookings: number;
  totalPackages: number;
  publishedPackages: number;
  draftPackages: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedTrips: number;
  cancelledTrips: number;
  totalSales: number;
  monthlyRevenue: number;
  pendingPayments: number;
  driverExpenses: number;
  netProfit: number;
  fastagBalance: number;
  activeVehicles: number;
  availableDrivers: number;
  vehiclesOnTripToday: number;
  driversOnTripToday: number;
  upcomingTrips: number;
  pendingCustomizations: number;
  pendingExpenseApprovals: number;
};

export type ChartPoint = { name?: string; month?: string; value: number };

export type DashboardPermissions = {
  canViewCustomers: boolean;
  canViewLeads: boolean;
  canViewBookings: boolean;
  canViewPayments: boolean;
  canViewExpenses: boolean;
  canViewVehicles: boolean;
  canViewDrivers: boolean;
  canViewPackages: boolean;
  canViewReports: boolean;
  quickActionPermissions: string[];
};
