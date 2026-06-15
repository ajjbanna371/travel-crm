"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  Bell,
  Car,
  ChevronDown,
  CreditCard,
  Gauge,
  HardDrive,
  FileText,
  LayoutDashboard,
  LogOut,
  Map,
  MessageCircle,
  Package,
  Receipt,
  ReceiptText,
  Route,
  Settings,
  ShieldCheck,
  ShieldAlert,
  Users,
  WalletCards
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types";

export const sidebarItems: NavItem[] = [
  { title: "Dashboard", href: "/agency/dashboard", icon: LayoutDashboard, permission: "dashboard.view" },
  {
    title: "CRM",
    icon: Users,
    children: [
      { title: "Customers", href: "/agency/customers", permission: "customer.view" },
      { title: "All Leads", href: "/agency/leads", permission: "lead.view" },
      { title: "Website Leads", href: "/agency/leads/website", permission: "lead.view" },
      { title: "Quotations", href: "/agency/quotations", permission: "quotation.view" },
      { title: "Kanban", href: "/agency/leads/kanban", permission: "lead.view" },
      { title: "Follow-ups", href: "/agency/follow-ups", permission: "lead.view" }
    ]
  },
  {
    title: "Operations",
    icon: CreditCard,
    children: [
      { title: "Bookings", href: "/agency/bookings", permission: "booking.view" },
      { title: "Assignments", href: "/agency/assignments", permission: "assignment.view" },
      { title: "On Trip", href: "/agency/on-trip", permission: "assignment.view" },
      { title: "Proforma Invoices", href: "/agency/proforma-invoices", permission: "proforma.view" },
      { title: "Payments", href: "/agency/payments", permission: "payment.view" },
      { title: "Expenses", href: "/agency/expenses", permission: "expense.view" }
    ]
  },
  {
    title: "Billing",
    icon: ReceiptText,
    children: [
      { title: "Booking Billing", href: "/agency/billing", permission: "booking.view" },
      { title: "Agency Billing", href: "/agency/settings/billing", permission: "settings.view" }
    ]
  },
  {
    title: "Travel",
    icon: Map,
    children: [
      { title: "Packages", href: "/agency/packages", permission: "package.view" },
      { title: "Itineraries", href: "/agency/itineraries", permission: "itinerary.view,itinerary.template" },
      { title: "Custom Itineraries", href: "/agency/custom-itineraries", permission: "itinerary.view" },
      { title: "Customizations", href: "/agency/customizations", permission: "booking.view,booking.update" }
    ]
  },
  {
    title: "Fleet",
    icon: Car,
    children: [
      { title: "Drivers", href: "/agency/drivers", permission: "driver.view" },
      { title: "Vehicles", href: "/agency/vehicles", permission: "vehicle.view" },
      { title: "Vehicle Categories", href: "/agency/vehicle-categories", permission: "vehicle.view" },
      { title: "FASTag", href: "/agency/fastag", permission: "fastag.view" },
      { title: "GPS Tracking", href: "/agency/gps", permission: "gps.view" }
    ]
  },
  {
    title: "Communication",
    icon: MessageCircle,
    children: [
      { title: "WhatsApp", href: "/agency/whatsapp", permission: "whatsapp.view" },
      { title: "Gmail", href: "/agency/gmail", permission: "gmail.view" },
      { title: "Notifications", href: "/agency/notifications", permission: "notification.view" },
      { title: "Alerts", href: "/agency/alerts", permission: "notification.view" }
    ]
  },
  {
    title: "Content",
    icon: FileText,
    children: [
      { title: "Blogs", href: "/agency/blogs", permission: "blog.view" },
      { title: "Gallery", href: "/agency/gallery", permission: "landing.update" }
    ]
  },
  { title: "Reports", href: "/agency/reports", icon: Receipt, permission: "report.view" },
  {
    title: "Settings",
    icon: Settings,
    children: [
      { title: "Roles", href: "/agency/settings/roles", permission: "role.view" },
      { title: "Permissions", href: "/agency/settings/permissions", permission: "role.view" },
      { title: "Audit Logs", href: "/agency/audit-logs", permission: "audit.view" },
      { title: "Activity", href: "/agency/activity", permission: "audit.view" },
      { title: "Files", href: "/agency/files", permission: "settings.view" },
      { title: "Jobs", href: "/agency/settings/jobs", permission: "settings.view" },
      { title: "Workspace", href: "/agency/settings", permission: "settings.view" },
      { title: "Usage", href: "/agency/settings/usage", permission: "settings.view" }
    ]
  }
];

export const agencySidebarItems: NavItem[] = sidebarItems;

export const superAdminSidebarItems: NavItem[] = [
  { title: "Dashboard", href: "/super-admin/dashboard", icon: LayoutDashboard },
  {
    title: "Agencies",
    icon: Users,
    children: [
      { title: "All Agencies", href: "/super-admin/agencies" },
      { title: "New Agency", href: "/super-admin/agencies/new" },
      { title: "Pending Approval", href: "/super-admin/agencies/pending" },
      { title: "Login Credentials", href: "/super-admin/agencies/credentials" }
    ]
  },
  {
    title: "Billing",
    icon: CreditCard,
    children: [
      { title: "Overview", href: "/super-admin/billing" },
      { title: "Plans", href: "/super-admin/billing/plans" },
      { title: "Subscriptions", href: "/super-admin/billing/subscriptions" },
      { title: "Payments", href: "/super-admin/billing/payments" },
      { title: "Invoices", href: "/super-admin/billing/invoices" },
      { title: "Usage", href: "/super-admin/billing/usage" }
    ]
  },
  {
    title: "Reports",
    icon: Receipt,
    children: [
      { title: "Reports", href: "/super-admin/reports" },
      { title: "Analytics", href: "/super-admin/analytics" }
    ]
  },
  {
    title: "Notifications",
    icon: Bell,
    children: [
      { title: "Notifications", href: "/super-admin/notifications" },
      { title: "New Notification", href: "/super-admin/notifications/new" },
      { title: "Alerts", href: "/super-admin/alerts" }
    ]
  },
  {
    title: "Audit & Security",
    icon: ShieldAlert,
    children: [
      { title: "Audit Logs", href: "/super-admin/audit-logs" },
      { title: "Activity", href: "/super-admin/activity" },
      { title: "Security Events", href: "/super-admin/security-events" }
    ]
  },
  {
    title: "Jobs / Queues",
    icon: HardDrive,
    children: [
      { title: "Jobs", href: "/super-admin/jobs" },
      { title: "Failed Jobs", href: "/super-admin/jobs/failed" },
      { title: "Queues", href: "/super-admin/jobs/queues" }
    ]
  },
  { title: "Files", href: "/super-admin/files", icon: Package },
  {
    title: "System",
    icon: Settings,
    children: [
      { title: "Settings", href: "/super-admin/settings" },
      { title: "System", href: "/super-admin/system" },
      { title: "Health", href: "/super-admin/health" }
    ]
  }
];

export function Sidebar({ collapsed, mobile = false, permissionKeys = ["*"], variant = "agency" }: { collapsed: boolean; mobile?: boolean; permissionKeys?: string[]; variant?: "agency" | "super-admin" }) {
  const items = variant === "super-admin" ? superAdminSidebarItems : agencySidebarItems;
  const visibleItems = items
    .map((item) => filterItem(item, permissionKeys))
    .filter((item): item is NavItem => Boolean(item));

  return (
    <motion.aside
      className={cn("z-40 flex h-screen flex-col border-r bg-card", mobile ? "w-full" : "fixed inset-y-0 left-0 hidden md:flex")}
      animate={{ width: mobile ? "100%" : collapsed ? 72 : 260 }}
      transition={{ type: "spring", damping: 28, stiffness: 240 }}
    >
      <div className="flex h-16 items-center gap-3 border-b px-4">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-sm font-bold text-white">TC</div>
        {!collapsed || mobile ? (
          <div className="min-w-0">
            <p className="truncate font-heading text-sm font-semibold">TravelCRM</p>
            <p className="truncate text-xs text-muted-foreground">{variant === "super-admin" ? "Super admin workspace" : "Agency workspace"}</p>
          </div>
        ) : null}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {visibleItems.map((item) => (
          <SidebarItem key={item.title} item={item} collapsed={collapsed && !mobile} />
        ))}
      </nav>
      <div className="space-y-3 border-t p-3">
        <Link
          href="/logout"
          className={cn(
            "flex h-10 items-center gap-3 rounded-lg border px-3 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground",
            collapsed && !mobile && "justify-center px-0"
          )}
          title="Logout Account"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed || mobile ? <span className="truncate">Logout Account</span> : null}
        </Link>
        <div className={cn("rounded-xl bg-secondary p-3 text-secondary-foreground", collapsed && !mobile && "grid place-items-center p-2")}>
          <ShieldCheck className="h-5 w-5" />
          {!collapsed || mobile ? (
            <div className="mt-2">
              <p className="text-sm font-semibold">Enterprise ready</p>
              <p className="text-xs text-secondary-foreground/75">Roles, tenants, audit foundation</p>
            </div>
          ) : null}
        </div>
      </div>
    </motion.aside>
  );
}

function filterItem(item: NavItem, permissionKeys: string[]): NavItem | null {
  if (item.children) {
    const children = item.children.filter((child) => canSee(child.permission, permissionKeys));
    if (children.length === 0 && !canSee(item.permission, permissionKeys)) return null;
    return { ...item, children };
  }
  return canSee(item.permission, permissionKeys) ? item : null;
}

function canSee(permission: string | undefined, permissionKeys: string[]) {
  if (!permission || permissionKeys.includes("*")) return true;
  return permission.split(",").some((key) => permissionKeys.includes(key));
}

function SidebarItem({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const pathname = usePathname();
  const activeChildHref = item.children ? getActiveChildHref(item.children, pathname) : null;
  const [open, setOpen] = useState(() => Boolean(activeChildHref));
  const Icon = item.icon;
  const isActive = item.href ? pathname === item.href || pathname.startsWith(`${item.href}/`) : Boolean(activeChildHref);
  const content = (
    <div
      className={cn(
        "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground",
        isActive && "bg-secondary text-primary"
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed ? <span className="truncate">{item.title}</span> : null}
      {!collapsed && item.children ? <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", open && "rotate-180")} /> : null}
    </div>
  );

  return (
    <div>
      {item.href ? (
        <Link href={item.href}>{content}</Link>
      ) : item.children ? (
        <button type="button" className="w-full text-left" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
          {content}
        </button>
      ) : content}
      {!collapsed && item.children && open ? (
        <div className="ml-7 mt-1 space-y-1 border-l pl-3">
          {item.children.map((child) => (
            <Link
              key={child.href}
              href={child.href}
              className={cn(
                "block rounded-md px-3 py-2 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground",
                activeChildHref === child.href && "bg-accent text-foreground"
              )}
            >
              {child.title}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function getActiveChildHref(children: NonNullable<NavItem["children"]>, pathname: string) {
  return [...children]
    .sort((a, b) => b.href.length - a.href.length)
    .find((child) => pathname === child.href || pathname.startsWith(`${child.href}/`))
    ?.href ?? null;
}
