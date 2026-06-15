import { KPI_ICONS } from "../dashboard.constants";
import type { DashboardPermissions, DashboardStats } from "../dashboard.types";
import { DashboardKpiCard } from "./dashboard-kpi-card";

const currency = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export function DashboardKpiGrid({ stats, permissions }: { stats: DashboardStats; permissions: DashboardPermissions }) {
  const cards = [
    permissions.canViewCustomers && { key: "totalCustomers", title: "Total Customers", value: stats.totalCustomers, description: "Customer database", href: "/agency/dashboard/customers" },
    permissions.canViewLeads && { key: "totalLeads", title: "Total Leads", value: stats.totalLeads, description: "All captured leads", href: "/agency/dashboard/leads" },
    permissions.canViewBookings && { key: "totalBookings", title: "Total Bookings", value: stats.totalBookings, description: "All bookings", href: "/agency/bookings" },
    permissions.canViewPackages && { key: "totalPackages", title: "Total Packages", value: stats.totalPackages, description: "Package catalog", href: "/agency/packages" },
    permissions.canViewPackages && { key: "publishedPackages", title: "Published Packages", value: stats.publishedPackages, description: "Public catalog" },
    permissions.canViewPackages && { key: "draftPackages", title: "Draft Packages", value: stats.draftPackages, description: "Work in progress" },
    permissions.canViewBookings && { key: "pendingBookings", title: "Pending Bookings", value: stats.pendingBookings, description: "Need follow-up" },
    permissions.canViewBookings && { key: "confirmedBookings", title: "Confirmed Bookings", value: stats.confirmedBookings, description: "Ready for operations" },
    permissions.canViewBookings && { key: "completedTrips", title: "Completed Trips", value: stats.completedTrips, description: "Closed trips" },
    permissions.canViewBookings && { key: "cancelledTrips", title: "Cancelled Trips", value: stats.cancelledTrips, description: "Cancelled records" },
    permissions.canViewPayments && { key: "totalSales", title: "Total Sales", value: currency(stats.totalSales), description: "Paid revenue" },
    permissions.canViewPayments && { key: "monthlyRevenue", title: "Monthly Revenue", value: currency(stats.monthlyRevenue), description: "Selected range" },
    permissions.canViewPayments && { key: "pendingPayments", title: "Pending Payments", value: currency(stats.pendingPayments), description: "Pending or partial" },
    permissions.canViewExpenses && { key: "driverExpenses", title: "Driver Expenses", value: currency(stats.driverExpenses), description: "Approved expenses" },
    (permissions.canViewPayments || permissions.canViewExpenses) && { key: "netProfit", title: "Net Profit", value: currency(stats.netProfit), description: "Revenue minus expense" },
    { key: "fastagBalance", title: "FASTag Balance", value: currency(stats.fastagBalance), description: "Active accounts" },
    permissions.canViewVehicles && { key: "activeVehicles", title: "Active Vehicles", value: stats.activeVehicles, description: "Available now" },
    permissions.canViewDrivers && { key: "availableDrivers", title: "Available Drivers", value: stats.availableDrivers, description: "Ready for assignment" },
    permissions.canViewBookings && permissions.canViewVehicles && { key: "vehiclesOnTripToday", title: "Vehicles On Trip Today", value: stats.vehiclesOnTripToday, description: "Assigned to today's trips" },
    permissions.canViewBookings && permissions.canViewDrivers && { key: "driversOnTripToday", title: "Drivers On Trip Today", value: stats.driversOnTripToday, description: "Assigned to today's trips" },
    permissions.canViewBookings && { key: "upcomingTrips", title: "Upcoming Trips", value: stats.upcomingTrips, description: "Future confirmed trips" },
    permissions.canViewBookings && { key: "pendingCustomizations", title: "Pending Customizations", value: stats.pendingCustomizations, description: "Awaiting approval" },
    permissions.canViewExpenses && { key: "pendingExpenseApprovals", title: "Pending Expense Approvals", value: stats.pendingExpenseApprovals, description: "Submitted by drivers" }
  ].filter(Boolean) as Array<{ key: keyof typeof KPI_ICONS; title: string; value: string | number; description: string; href?: string }>;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {cards.map(({ key, ...card }) => <DashboardKpiCard key={key} {...card} icon={KPI_ICONS[key]} />)}
    </div>
  );
}
