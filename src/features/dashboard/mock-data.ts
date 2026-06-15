import { CalendarCheck, Car, IndianRupee, ReceiptText, TrendingUp, Users } from "lucide-react";
import type { KpiItem } from "@/components/cards/kpi-cards";
import type { ActivityItem } from "@/components/cards/activity-timeline";

export type BookingRow = {
  id: string;
  customer: string;
  destination: string;
  date: string;
  value: string;
  status: "Confirmed" | "Pending" | "Review";
};

export async function getDashboardMock() {
  const kpis: KpiItem[] = [
    { title: "Revenue", value: "₹42.8L", change: "+18.4% from last month", icon: IndianRupee, tone: "success" },
    { title: "Bookings", value: "384", change: "42 departures this week", icon: CalendarCheck, tone: "info" },
    { title: "Leads", value: "1,248", change: "312 high-intent leads", icon: Users, tone: "success" },
    { title: "Upcoming Trips", value: "96", change: "18 need document checks", icon: TrendingUp, tone: "warning" },
    { title: "Driver Expenses", value: "₹8.6L", change: "6 approvals pending", icon: ReceiptText, tone: "warning" },
    { title: "Active Vehicles", value: "72", change: "94% fleet utilization", icon: Car, tone: "info" }
  ];

  const revenue = [
    { label: "Jan", value: 18 },
    { label: "Feb", value: 22 },
    { label: "Mar", value: 28 },
    { label: "Apr", value: 31 },
    { label: "May", value: 37 },
    { label: "Jun", value: 43 }
  ];

  const bookings = [
    { label: "Mon", value: 32 },
    { label: "Tue", value: 41 },
    { label: "Wed", value: 36 },
    { label: "Thu", value: 52 },
    { label: "Fri", value: 58 },
    { label: "Sat", value: 63 }
  ];

  const customers = [
    { label: "W1", value: 420 },
    { label: "W2", value: 518 },
    { label: "W3", value: 642 },
    { label: "W4", value: 736 },
    { label: "W5", value: 884 }
  ];

  const bookingsTable: BookingRow[] = [
    { id: "BK-2408", customer: "Nisha Kapoor", destination: "Bali, Indonesia", date: "12 Jun 2026", value: "₹2,48,000", status: "Confirmed" },
    { id: "BK-2409", customer: "Arjun Rao", destination: "Dubai, UAE", date: "15 Jun 2026", value: "₹1,72,000", status: "Pending" },
    { id: "BK-2410", customer: "Meera Iyer", destination: "Kashmir, India", date: "19 Jun 2026", value: "₹96,000", status: "Review" },
    { id: "BK-2411", customer: "Kabir Shah", destination: "Singapore", date: "22 Jun 2026", value: "₹3,12,000", status: "Confirmed" }
  ];

  const activities: ActivityItem[] = [
    { title: "Payment received", description: "Bali honeymoon package balance cleared.", time: "8m", tone: "success" },
    { title: "Driver assignment pending", description: "Kashmir SUV itinerary needs vehicle confirmation.", time: "24m", tone: "warning" },
    { title: "Lead escalated", description: "Corporate offsite inquiry moved to priority queue.", time: "1h", tone: "info" },
    { title: "Expense flagged", description: "Fuel claim exceeds configured route estimate.", time: "2h", tone: "danger" }
  ];

  const approvals = [
    "Refund approval for Dubai family package",
    "Driver allowance for Manali route",
    "Hotel upgrade exception for Goa group",
    "Custom itinerary margin override"
  ];

  return { kpis, revenue, bookings, customers, bookingsTable, activities, approvals };
}
