import { z } from "zod";
import { moduleKeys } from "@/db/schema";
import { AGENCY_STATUSES, SUBSCRIPTION_STATUSES } from "./super-admin.constants";

const phoneSchema = z.string().max(20).optional().or(z.literal(""));
const dateSchema = z.coerce.date().optional().nullable();
const moneySchema = z.union([z.coerce.number().min(0), z.string().regex(/^\d+(\.\d{1,2})?$/)]);
const moduleSchema = z.enum(moduleKeys).array().min(1, "Select at least one module.");
const slugSchema = z.string().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens.");

export const createAgencySchema = z.object({
  name: z.string().min(2),
  slug: slugSchema.optional().or(z.literal("")),
  ownerName: z.string().min(2),
  ownerEmail: z.string().email(),
  ownerPhone: phoneSchema,
  logoUrl: z.string().url().optional().or(z.literal("")),
  businessEmail: z.string().email().optional().or(z.literal("")),
  businessPhone: phoneSchema,
  websiteUrl: z.string().url().optional().or(z.literal("")),
  whatsappNumber: phoneSchema,
  gstNumber: z.string().max(255).optional().or(z.literal("")),
  panNumber: z.string().max(255).optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  state: z.string().optional().or(z.literal("")),
  country: z.string().min(2).default("India"),
  planId: z.string().uuid(),
  trialEndsAt: dateSchema,
  planExpiresAt: dateSchema,
  status: z.enum(AGENCY_STATUSES).default("PENDING"),
  modules: moduleSchema
});

export const updateAgencySchema = createAgencySchema.partial().extend({ id: z.string().uuid() });
export const approveAgencySchema = z.object({ id: z.string().uuid(), planId: z.string().uuid().optional(), modules: z.enum(moduleKeys).array().optional() });
export const rejectAgencySchema = z.object({ id: z.string().uuid(), reason: z.string().min(5, "Rejection reason is required.") });
export const updateAgencyStatusSchema = z.object({ id: z.string().uuid(), status: z.enum(AGENCY_STATUSES), reason: z.string().optional() });
export const assignPlanSchema = z.object({
  agencyId: z.string().uuid(),
  planId: z.string().uuid(),
  status: z.enum(SUBSCRIPTION_STATUSES).default("ACTIVE"),
  trialEndsAt: dateSchema,
  expiresAt: dateSchema
});

export const createSubscriptionPlanSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional().or(z.literal("")),
  priceMonthly: moneySchema,
  priceYearly: moneySchema,
  maxUsers: z.coerce.number().int().positive(),
  maxDrivers: z.coerce.number().int().positive(),
  maxVehicles: z.coerce.number().int().positive(),
  maxPackages: z.coerce.number().int().positive(),
  modules: moduleSchema,
  isActive: z.coerce.boolean().default(true)
});

export const updateSubscriptionPlanSchema = createSubscriptionPlanSchema.partial().extend({ id: z.string().uuid() });
export const updateAgencyModulesSchema = z.object({ agencyId: z.string().uuid(), modules: moduleSchema });

export const platformSettingsSchema = z.object({
  platformName: z.string().min(2),
  logoUrl: z.string().url().optional().or(z.literal("")),
  supportEmail: z.string().email(),
  defaultTrialDays: z.coerce.number().int().positive(),
  defaultEnabledModules: moduleSchema,
  maintenanceMode: z.coerce.boolean().default(false),
  showBlogsPage: z.coerce.boolean().default(false),
  showGalleryPage: z.coerce.boolean().default(false),
  notificationSettings: z.object({
    agencyApprovals: z.coerce.boolean(),
    subscriptionExpiry: z.coerce.boolean(),
    paymentAlerts: z.coerce.boolean()
  })
});

export type CreateAgencyInput = z.infer<typeof createAgencySchema>;
export type UpdateAgencyInput = z.infer<typeof updateAgencySchema>;
export type AssignPlanInput = z.infer<typeof assignPlanSchema>;
export type CreateSubscriptionPlanInput = z.infer<typeof createSubscriptionPlanSchema>;
export type UpdateSubscriptionPlanInput = z.infer<typeof updateSubscriptionPlanSchema>;
export type PlatformSettingsInput = z.infer<typeof platformSettingsSchema>;
