import { moduleKeys, type ModuleKey } from "@/db/schema";

export const AGENCY_STATUSES = ["PENDING", "ACTIVE", "INACTIVE", "SUSPENDED", "EXPIRED", "REJECTED"] as const;
export const SUBSCRIPTION_STATUSES = ["TRIAL", "ACTIVE", "PAST_DUE", "EXPIRED", "CANCELLED"] as const;

export const SUPER_ADMIN_MODULES = moduleKeys;

export const DEFAULT_AGENCY_MODULES: ModuleKey[] = [
  "CRM",
  "LEADS",
  "STAFF",
  "PACKAGES",
  "BOOKINGS",
  "PAYMENTS",
  "REPORTS",
  "GMAIL",
  "NOTIFICATIONS"
];

export const DEFAULT_PLATFORM_SETTINGS = {
  platformName: "Travel CRM SaaS",
  logoUrl: "",
  supportEmail: "support@travelcrm.com",
  defaultTrialDays: 14,
  defaultEnabledModules: DEFAULT_AGENCY_MODULES,
  maintenanceMode: false,
  showBlogsPage: false,
  showGalleryPage: false,
  notificationSettings: {
    agencyApprovals: true,
    subscriptionExpiry: true,
    paymentAlerts: true
  }
};

export const STATUS_TRANSITIONS: Record<(typeof AGENCY_STATUSES)[number], Array<(typeof AGENCY_STATUSES)[number]>> = {
  PENDING: ["ACTIVE", "REJECTED", "SUSPENDED"],
  ACTIVE: ["INACTIVE", "SUSPENDED", "EXPIRED"],
  INACTIVE: ["ACTIVE", "SUSPENDED"],
  SUSPENDED: ["ACTIVE", "INACTIVE"],
  EXPIRED: ["ACTIVE", "SUSPENDED"],
  REJECTED: ["PENDING", "ACTIVE"]
};
