import { and, count, desc, eq, gte, like, inArray, isNull, lte, or, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import {
  agencies,
  agencyModules,
  agencySubscriptions,
  auditLogs,
  bookings,
  customers,
  moduleKeys,
  notifications,
  payments,
  platformSettings,
  roles,
  subscriptionPlans,
  users,
  type ModuleKey
} from "@/db/schema";
import { hashPassword } from "@/lib/password";
import { sendPlatformEmail } from "@/lib/platform-email";
import { DEFAULT_AGENCY_MODULES, DEFAULT_PLATFORM_SETTINGS, STATUS_TRANSITIONS } from "./super-admin.constants";
import type { AgencyListFilters, AgencyStatus, AuditLogFilters, DashboardStats } from "./super-admin.types";
import type { AssignPlanInput, CreateAgencyInput, CreateSubscriptionPlanInput, PlatformSettingsInput, UpdateAgencyInput, UpdateSubscriptionPlanInput } from "./super-admin.schema";

const DEFAULT_PASSWORD = "Admin@123";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

async function uniqueAgencySlug(value: string) {
  const base = slugify(value) || `agency-${Date.now()}`;
  let candidate = base;
  let suffix = 1;
  while (true) {
    const [existing] = await db.select({ id: agencies.id }).from(agencies).where(eq(agencies.slug, candidate)).limit(1);
    if (!existing) return candidate;
    candidate = `${base}-${suffix++}`;
  }
}

function toMoney(value: string | number | undefined) {
  if (value === undefined) return undefined;
  return Number(value).toFixed(2);
}

function toDate(value: Date | null | undefined) {
  return value ? new Date(value) : null;
}

function numberValue(value: unknown) {
  return Number(value ?? 0);
}

async function getAgencyStatusRecord(id: string) {
  const [agency] = await db
    .select({
      id: agencies.id,
      name: agencies.name,
      status: agencies.status,
      planExpiresAt: agencies.planExpiresAt
    })
    .from(agencies)
    .where(and(eq(agencies.id, id), isNull(agencies.deletedAt)))
    .limit(1);
  return agency ?? null;
}

async function getAgencyApprovalRecord(id: string) {
  const [agency] = await db
    .select({
      id: agencies.id,
      name: agencies.name,
      status: agencies.status,
      planExpiresAt: agencies.planExpiresAt,
      ownerName: agencies.ownerName,
      ownerEmail: agencies.ownerEmail
    })
    .from(agencies)
    .where(and(eq(agencies.id, id), isNull(agencies.deletedAt)))
    .limit(1);
  return agency ?? null;
}

async function writeAudit(tx: { insert: typeof db.insert }, data: { agencyId?: string | null; userId?: string | null; action: string; entityType: string; entityId?: string | null; oldValues?: Record<string, unknown> | null; newValues?: Record<string, unknown> | null }) {
  await tx.insert(auditLogs).values({
    agencyId: data.agencyId ?? null,
    userId: data.userId ?? null,
    action: data.action,
    entityType: data.entityType,
    entityId: data.entityId ?? null,
    oldValues: data.oldValues ?? null,
    newValues: data.newValues ?? null
  });
}

export async function getSuperAdminDashboardStats(): Promise<DashboardStats> {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [agencyTotals] = await db
    .select({
      totalAgencies: count(agencies.id),
      activeAgencies: sql<number>`sum(case when ${agencies.status} = 'ACTIVE' then 1 else 0 end)`,
      pendingApprovals: sql<number>`sum(case when ${agencies.status} = 'PENDING' then 1 else 0 end)`,
      suspendedAgencies: sql<number>`sum(case when ${agencies.status} = 'SUSPENDED' then 1 else 0 end)`
    })
    .from(agencies)
    .where(isNull(agencies.deletedAt));

  const [subscriptionTotals] = await db
    .select({
      expiredPlans: sql<number>`sum(case when ${agencySubscriptions.status} = 'EXPIRED' or ${agencySubscriptions.expiresAt} < now() then 1 else 0 end)`,
      trialAgencies: sql<number>`sum(case when ${agencySubscriptions.status} = 'TRIAL' then 1 else 0 end)`,
      monthlySaasRevenue: sql<string>`coalesce(sum(case when ${agencySubscriptions.status} in ('ACTIVE','TRIAL') then ${subscriptionPlans.priceMonthly} else 0 end), 0)`
    })
    .from(agencySubscriptions)
    .innerJoin(subscriptionPlans, eq(agencySubscriptions.planId, subscriptionPlans.id));

  const [platformRevenue] = await db
    .select({ totalPlatformRevenue: sql<string>`coalesce(sum(${payments.amount}), 0)` })
    .from(payments)
    .where(eq(payments.status, "PAID"));

  const [currentMonthRevenue] = await db
    .select({ monthly: sql<string>`coalesce(sum(case when ${agencySubscriptions.status} in ('ACTIVE','TRIAL') then ${subscriptionPlans.priceMonthly} else 0 end), 0)` })
    .from(agencySubscriptions)
    .innerJoin(subscriptionPlans, eq(agencySubscriptions.planId, subscriptionPlans.id))
    .where(gte(agencySubscriptions.createdAt, monthStart));

  return {
    totalAgencies: numberValue(agencyTotals?.totalAgencies),
    activeAgencies: numberValue(agencyTotals?.activeAgencies),
    pendingApprovals: numberValue(agencyTotals?.pendingApprovals),
    suspendedAgencies: numberValue(agencyTotals?.suspendedAgencies),
    expiredPlans: numberValue(subscriptionTotals?.expiredPlans),
    trialAgencies: numberValue(subscriptionTotals?.trialAgencies),
    monthlySaasRevenue: numberValue(currentMonthRevenue?.monthly || subscriptionTotals?.monthlySaasRevenue),
    totalPlatformRevenue: numberValue(platformRevenue?.totalPlatformRevenue)
  };
}

export async function getAgencyGrowthStats() {
  return db
    .select({
      month: sql<string>`date_format(min(${agencies.createdAt}), '%b %Y')`,
      agencies: count(agencies.id)
    })
    .from(agencies)
    .where(isNull(agencies.deletedAt))
    .groupBy(sql`date_format(${agencies.createdAt}, '%Y-%m')`)
    .orderBy(sql`date_format(${agencies.createdAt}, '%Y-%m')`);
}

export async function getPlatformRevenueStats() {
  return db
    .select({
      month: sql<string>`date_format(min(${payments.paymentDate}), '%b %Y')`,
      revenue: sql<string>`coalesce(sum(${payments.amount}), 0)`
    })
    .from(payments)
    .where(eq(payments.status, "PAID"))
    .groupBy(sql`date_format(${payments.paymentDate}, '%Y-%m')`)
    .orderBy(sql`date_format(${payments.paymentDate}, '%Y-%m')`);
}

export async function getPlanDistributionStats() {
  return db
    .select({ name: subscriptionPlans.name, value: count(agencySubscriptions.id) })
    .from(subscriptionPlans)
    .leftJoin(agencySubscriptions, eq(agencySubscriptions.planId, subscriptionPlans.id))
    .groupBy(subscriptionPlans.id)
    .orderBy(subscriptionPlans.name);
}

export async function getAgencyStatusDistributionStats() {
  return db
    .select({ name: agencies.status, value: count(agencies.id) })
    .from(agencies)
    .where(isNull(agencies.deletedAt))
    .groupBy(agencies.status);
}

export async function listAgencies(filters: AgencyListFilters = {}) {
  const conditions = [isNull(agencies.deletedAt)];
  if (filters.search) {
    conditions.push(or(like(agencies.name, `%${filters.search}%`), like(agencies.slug, `%${filters.search}%`), like(agencies.ownerEmail, `%${filters.search}%`))!);
  }
  if (filters.status) conditions.push(eq(agencies.status, filters.status));
  if (filters.city) conditions.push(like(agencies.city, `%${filters.city}%`));
  if (filters.state) conditions.push(like(agencies.state, `%${filters.state}%`));
  if (filters.planId) conditions.push(eq(agencySubscriptions.planId, filters.planId));

  return db
    .select({
      id: agencies.id,
      name: agencies.name,
      slug: agencies.slug,
      ownerName: agencies.ownerName,
      ownerEmail: agencies.ownerEmail,
      ownerPhone: agencies.ownerPhone,
      city: agencies.city,
      state: agencies.state,
      status: agencies.status,
      trialEndsAt: agencies.trialEndsAt,
      planExpiresAt: agencies.planExpiresAt,
      createdAt: agencies.createdAt,
      planName: subscriptionPlans.name,
      subscriptionStatus: agencySubscriptions.status
    })
    .from(agencies)
    .leftJoin(agencySubscriptions, eq(agencySubscriptions.agencyId, agencies.id))
    .leftJoin(subscriptionPlans, eq(agencySubscriptions.planId, subscriptionPlans.id))
    .where(and(...conditions))
    .orderBy(desc(agencies.createdAt));
}

export async function listAgencyLoginCredentials() {
  const rows = await db
    .select({
      agencyId: agencies.id,
      agencyName: agencies.name,
      agencySlug: agencies.slug,
      agencyStatus: agencies.status,
      ownerName: agencies.ownerName,
      ownerEmail: agencies.ownerEmail,
      adminUserId: users.id,
      adminName: users.name,
      adminEmail: users.email,
      adminMobile: users.mobile,
      adminActive: users.isActive,
      createdAt: agencies.createdAt
    })
    .from(agencies)
    .leftJoin(users, and(eq(users.agencyId, agencies.id), eq(users.userRole, "AGENCY_ADMIN"), isNull(users.deletedAt)))
    .where(isNull(agencies.deletedAt))
    .orderBy(desc(agencies.createdAt));

  const registrationActions = rows.length
    ? await db
        .select({
          agencyId: auditLogs.agencyId,
          action: auditLogs.action
        })
        .from(auditLogs)
        .where(and(inArray(auditLogs.agencyId, rows.map((row) => row.agencyId)), inArray(auditLogs.action, ["AGENCY_REGISTERED", "AGENCY_CREATED"])))
    : [];

  const actionByAgencyId = new Map(registrationActions.map((row) => [row.agencyId, row.action]));

  return rows.map((row) => {
    const registrationAction = actionByAgencyId.get(row.agencyId);
    const passwordHint = registrationAction === "AGENCY_REGISTERED" ? "Owner-created password" : "Admin@123";
    const canLogin = row.agencyStatus === "ACTIVE" && Boolean(row.adminActive);

    return {
      ...row,
      passwordHint,
      canLogin
    };
  });
}

export async function getAgencyById(id: string) {
  const [agency] = await db
    .select({
      id: agencies.id,
      name: agencies.name,
      slug: agencies.slug,
      ownerName: agencies.ownerName,
      ownerEmail: agencies.ownerEmail,
      ownerPhone: agencies.ownerPhone,
      businessEmail: agencies.businessEmail,
      businessPhone: agencies.businessPhone,
      logoUrl: agencies.logoUrl,
      address: agencies.address,
      city: agencies.city,
      state: agencies.state,
      country: agencies.country,
      status: agencies.status,
      rejectionReason: agencies.rejectionReason,
      trialEndsAt: agencies.trialEndsAt,
      planExpiresAt: agencies.planExpiresAt,
      createdAt: agencies.createdAt,
      updatedAt: agencies.updatedAt,
      deletedAt: agencies.deletedAt
    })
    .from(agencies)
    .where(and(eq(agencies.id, id), isNull(agencies.deletedAt)))
    .limit(1);
  if (!agency) return null;

  let profileExtras = {
    websiteUrl: null as string | null,
    whatsappNumber: null as string | null,
    gstNumber: null as string | null,
    panNumber: null as string | null
  };
  try {
    const [extra] = await db
      .select({
        websiteUrl: agencies.websiteUrl,
        whatsappNumber: agencies.whatsappNumber,
        gstNumber: agencies.gstNumber,
        panNumber: agencies.panNumber
      })
      .from(agencies)
      .where(eq(agencies.id, id))
      .limit(1);
    if (extra) profileExtras = extra;
  } catch {
    // Older databases won't have these profile columns yet.
  }

  const [owner] = await db
    .select({ id: users.id, name: users.name, email: users.email, mobile: users.mobile, userRole: users.userRole, isActive: users.isActive, createdAt: users.createdAt })
    .from(users)
    .where(and(eq(users.agencyId, id), eq(users.userRole, "AGENCY_ADMIN"), isNull(users.deletedAt)))
    .limit(1);

  const [subscription] = await db
    .select({
      id: agencySubscriptions.id,
      status: agencySubscriptions.status,
      trialEndsAt: agencySubscriptions.trialEndsAt,
      expiresAt: agencySubscriptions.expiresAt,
      planId: subscriptionPlans.id,
      planName: subscriptionPlans.name,
      priceMonthly: subscriptionPlans.priceMonthly,
      priceYearly: subscriptionPlans.priceYearly
    })
    .from(agencySubscriptions)
    .innerJoin(subscriptionPlans, eq(agencySubscriptions.planId, subscriptionPlans.id))
    .where(eq(agencySubscriptions.agencyId, id))
    .orderBy(desc(agencySubscriptions.createdAt))
    .limit(1);

  const modules = await db.select().from(agencyModules).where(eq(agencyModules.agencyId, id)).orderBy(agencyModules.moduleKey);
  const [counts] = await db
    .select({
      usersCount: sql<number>`(select count(*) from ${users} where ${users.agencyId} = ${id} and ${users.deletedAt} is null)`,
      customersCount: sql<number>`(select count(*) from ${customers} where ${customers.agencyId} = ${id} and ${customers.deletedAt} is null)`,
      bookingsCount: sql<number>`(select count(*) from ${bookings} where ${bookings.agencyId} = ${id} and ${bookings.deletedAt} is null)`,
      revenue: sql<string>`(select coalesce(sum(${payments.amount}), 0) from ${payments} where ${payments.agencyId} = ${id} and ${payments.status} = 'PAID')`
    })
    .from(agencies)
    .where(eq(agencies.id, id))
    .limit(1);
  let recentActivity: Awaited<ReturnType<typeof getAuditLogs>> = [];
  try {
    recentActivity = await getAuditLogs({ agencyId: id });
  } catch {
    recentActivity = [];
  }

  return { agency: { ...agency, ...profileExtras }, owner: owner ?? null, subscription: subscription ?? null, modules, counts, recentActivity: recentActivity.slice(0, 8) };
}

export async function createAgency(data: CreateAgencyInput, performedById?: string) {
  const slug = data.slug || (await uniqueAgencySlug(data.name));
  const existing = await db
    .select({ id: agencies.id })
    .from(agencies)
    .where(or(eq(agencies.slug, slug), eq(agencies.ownerEmail, data.ownerEmail)))
    .limit(1);
  if (existing.length) throw new Error("Agency slug or owner email already exists.");

  const [existingUser] = await db.select({ id: users.id }).from(users).where(eq(users.email, data.ownerEmail)).limit(1);
  if (existingUser) throw new Error("Owner email is already used by a user.");

  const passwordHash = await hashPassword(DEFAULT_PASSWORD);
  const insertAgency = async (tx: typeof db, includeExtended: boolean) => {
    const [agency] = await tx
      .insert(agencies)
      .values({
        name: data.name,
        slug,
        ownerName: data.ownerName,
        ownerEmail: data.ownerEmail,
        ownerPhone: data.ownerPhone ?? "",
        logoUrl: data.logoUrl || null,
        businessEmail: data.businessEmail || null,
        businessPhone: data.businessPhone || null,
        ...(includeExtended
          ? {
              websiteUrl: data.websiteUrl || null,
              whatsappNumber: data.whatsappNumber || null,
              gstNumber: data.gstNumber || null,
              panNumber: data.panNumber || null
            }
          : {}),
        address: data.address || null,
        city: data.city || null,
        state: data.state || null,
        country: data.country,
        status: data.status,
        trialEndsAt: toDate(data.trialEndsAt),
        planExpiresAt: toDate(data.planExpiresAt)
      })
      .returning();
    return agency;
  };

  const result = await db.transaction(async (tx) => {
    let agency;
    try {
      agency = await insertAgency(tx, true);
    } catch (error) {
      if (!(error instanceof Error) || !/website_url|whatsapp_number|gst_number|pan_number/i.test(error.message)) throw error;
      agency = await insertAgency(tx, false);
    }

    const [adminRole] = await tx.insert(roles).values({ agencyId: agency.id, name: "Admin", description: "Agency administrator", isSystem: true }).returning();
    const [adminUser] = await tx
      .insert(users)
      .values({
        agencyId: agency.id,
        roleId: adminRole.id,
        name: data.ownerName,
        email: data.ownerEmail,
        mobile: data.ownerPhone || null,
        passwordHash,
        userRole: "AGENCY_ADMIN",
        isActive: data.status !== "SUSPENDED" && data.status !== "REJECTED"
      })
      .returning({ id: users.id, name: users.name, email: users.email });

    await tx.insert(agencySubscriptions).values({
      agencyId: agency.id,
      planId: data.planId,
      status: data.status === "ACTIVE" ? "ACTIVE" : "TRIAL",
      trialEndsAt: toDate(data.trialEndsAt),
      expiresAt: toDate(data.planExpiresAt)
    });
    await tx.insert(agencyModules).values(data.modules.map((moduleKey) => ({ agencyId: agency.id, moduleKey, isEnabled: true }))).onConflictDoNothing();
    await writeAudit(tx, { agencyId: agency.id, userId: performedById, action: "AGENCY_CREATED", entityType: "agency", entityId: agency.id, newValues: { name: agency.name, status: agency.status, modules: data.modules } });
    return { agency, adminUser, generatedPassword: DEFAULT_PASSWORD };
  });

  return result;
}

export async function updateAgency(id: string, data: UpdateAgencyInput, performedById?: string) {
  const oldAgency = await getAgencyById(id);
  if (!oldAgency) throw new Error("Agency not found.");

  const baseUpdate = {
    name: data.name ?? oldAgency.agency.name,
    slug: data.slug || oldAgency.agency.slug,
    ownerName: data.ownerName ?? oldAgency.agency.ownerName,
    ownerEmail: data.ownerEmail ?? oldAgency.agency.ownerEmail,
    ownerPhone: data.ownerPhone ?? oldAgency.agency.ownerPhone,
    logoUrl: data.logoUrl === undefined ? oldAgency.agency.logoUrl : data.logoUrl || null,
    businessEmail: data.businessEmail === undefined ? oldAgency.agency.businessEmail : data.businessEmail || null,
    businessPhone: data.businessPhone === undefined ? oldAgency.agency.businessPhone : data.businessPhone || null,
    address: data.address === undefined ? oldAgency.agency.address : data.address || null,
    city: data.city === undefined ? oldAgency.agency.city : data.city || null,
    state: data.state === undefined ? oldAgency.agency.state : data.state || null,
    country: data.country ?? oldAgency.agency.country,
    trialEndsAt: data.trialEndsAt === undefined ? oldAgency.agency.trialEndsAt : toDate(data.trialEndsAt),
    planExpiresAt: data.planExpiresAt === undefined ? oldAgency.agency.planExpiresAt : toDate(data.planExpiresAt),
    updatedAt: new Date()
  } as const;

  const extendedUpdate = {
    ...baseUpdate,
    websiteUrl: data.websiteUrl || null,
    whatsappNumber: data.whatsappNumber || null,
    gstNumber: data.gstNumber || null,
    panNumber: data.panNumber || null
  } as const;

  let agency;
  try {
    await db.update(agencies).set(extendedUpdate).where(eq(agencies.id, id));
  } catch (error) {
    if (!(error instanceof Error) || !/website_url|whatsapp_number|gst_number|pan_number/i.test(error.message)) throw error;
    await db.update(agencies).set(baseUpdate).where(eq(agencies.id, id));
  }
  agency = (await getAgencyById(id))?.agency;
  await writeAudit(db, { agencyId: id, userId: performedById, action: "AGENCY_UPDATED", entityType: "agency", entityId: id, oldValues: oldAgency.agency, newValues: agency });
  return agency;
}

export async function updateAgencyStatus(id: string, status: AgencyStatus, performedById?: string, reason?: string) {
  const oldAgency = await getAgencyStatusRecord(id);
  if (!oldAgency) throw new Error("Agency not found.");
  if (!STATUS_TRANSITIONS[oldAgency.status].includes(status)) {
    throw new Error(`Cannot change agency from ${oldAgency.status} to ${status}.`);
  }

  return db.transaction(async (tx) => {
    await tx.update(agencies).set({ status, rejectionReason: status === "REJECTED" ? reason ?? null : null, updatedAt: new Date() }).where(eq(agencies.id, id));
    if (status === "SUSPENDED" || status === "INACTIVE") {
      await tx.update(users).set({ isActive: false, updatedAt: new Date() }).where(eq(users.agencyId, id));
    }
    if (status === "ACTIVE") {
      await tx.update(users).set({ isActive: true, updatedAt: new Date() }).where(and(eq(users.agencyId, id), eq(users.userRole, "AGENCY_ADMIN")));
    }
    await writeAudit(tx, { agencyId: id, userId: performedById, action: `AGENCY_${status}`, entityType: "agency", entityId: id, oldValues: { status: oldAgency.status }, newValues: { status, reason } });
    return { ...oldAgency, status, rejectionReason: status === "REJECTED" ? reason ?? null : null };
  });
}

export async function approveAgency(id: string, data: { planId?: string; modules?: ModuleKey[] } = {}, performedById?: string) {
  const agency = await getAgencyApprovalRecord(id);
  if (!agency) throw new Error("Agency not found.");
  if (!["PENDING", "REJECTED"].includes(agency.status)) throw new Error("Only pending or rejected agencies can be approved.");
  const enabledModules = data.modules?.length ? data.modules : DEFAULT_AGENCY_MODULES;

  const updated = await db.transaction(async (tx) => {
    await tx.update(agencies).set({ status: "ACTIVE", rejectionReason: null, updatedAt: new Date() }).where(eq(agencies.id, id));
    await tx.update(users).set({ isActive: true, updatedAt: new Date() }).where(and(eq(users.agencyId, id), eq(users.userRole, "AGENCY_ADMIN")));
    if (data.planId) {
      await tx.insert(agencySubscriptions).values({ agencyId: id, planId: data.planId, status: "ACTIVE", startedAt: new Date(), expiresAt: agency.planExpiresAt }).onConflictDoNothing();
    }
    await tx.delete(agencyModules).where(eq(agencyModules.agencyId, id));
    await tx.insert(agencyModules).values(enabledModules.map((moduleKey) => ({ agencyId: id, moduleKey, isEnabled: true })));
    await tx.insert(notifications).values({ agencyId: id, title: "Agency approved", message: "Your agency has been approved and activated.", type: "SUCCESS", metadata: { approvedBy: performedById ?? null } });
    await writeAudit(tx, { agencyId: id, userId: performedById, action: "AGENCY_APPROVED", entityType: "agency", entityId: id, oldValues: { status: agency.status }, newValues: { status: "ACTIVE", modules: enabledModules } });
    return { ...agency, status: "ACTIVE" as const };
  });

  const loginUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/login`;
  const emailResult = await sendPlatformEmail({
    to: agency.ownerEmail,
    subject: "Your TravelCRM agency account is approved",
    body: [
      `Hello ${agency.ownerName},`,
      "",
      `Your agency "${agency.name}" has been approved and activated on TravelCRM.`,
      "",
      "Login details:",
      `Login URL: ${loginUrl}`,
      `Email: ${agency.ownerEmail}`,
      "Password: Use the password you created during registration. If this agency was created manually by Super Admin, use Admin@123.",
      "",
      "You can now sign in and access your agency admin panel.",
      "",
      "Regards,",
      "TravelCRM"
    ].join("\n")
  });

  await db.insert(notifications).values({
    agencyId: id,
    title: emailResult.status === "sent" ? "Approval email sent" : "Approval email not sent",
    message: emailResult.status === "sent" ? "Login details were emailed to the agency owner." : emailResult.status === "skipped" ? emailResult.reason : emailResult.error,
    type: emailResult.status === "sent" ? "SUCCESS" : "WARNING",
    metadata: { ownerEmail: agency.ownerEmail, emailResult }
  });

  return { ...updated, emailResult };
}

export async function rejectAgency(id: string, reason: string, performedById?: string) {
  const agency = await updateAgencyStatus(id, "REJECTED", performedById, reason);
  await db.insert(notifications).values({ agencyId: id, title: "Agency rejected", message: reason, type: "ERROR", metadata: { rejectedBy: performedById ?? null } });
  return agency;
}

export async function assignAgencyPlan(id: string, data: AssignPlanInput, performedById?: string) {
  return db.transaction(async (tx) => {
    await tx.update(agencySubscriptions).set({ status: "CANCELLED", cancelledAt: new Date(), updatedAt: new Date() }).where(and(eq(agencySubscriptions.agencyId, id), inArray(agencySubscriptions.status, ["TRIAL", "ACTIVE", "PAST_DUE"])));
    const [subscription] = await tx
      .insert(agencySubscriptions)
      .values({ agencyId: id, planId: data.planId, status: data.status, trialEndsAt: toDate(data.trialEndsAt), expiresAt: toDate(data.expiresAt) })
      .returning();
    await tx.update(agencies).set({ trialEndsAt: toDate(data.trialEndsAt), planExpiresAt: toDate(data.expiresAt), updatedAt: new Date() }).where(eq(agencies.id, id));
    await writeAudit(tx, { agencyId: id, userId: performedById, action: "AGENCY_PLAN_ASSIGNED", entityType: "agency_subscription", entityId: subscription.id, newValues: { planId: data.planId, status: data.status } });
    return subscription;
  });
}

export async function updateAgencyModules(id: string, modules: ModuleKey[], performedById?: string) {
  return db.transaction(async (tx) => {
    await tx.delete(agencyModules).where(eq(agencyModules.agencyId, id));
    const rows = await tx.insert(agencyModules).values(modules.map((moduleKey) => ({ agencyId: id, moduleKey, isEnabled: true }))).returning();
    await writeAudit(tx, { agencyId: id, userId: performedById, action: "AGENCY_MODULES_UPDATED", entityType: "agency", entityId: id, newValues: { modules } });
    return rows;
  });
}

export async function listSubscriptionPlans() {
  return db
    .select({
      id: subscriptionPlans.id,
      name: subscriptionPlans.name,
      description: subscriptionPlans.description,
      priceMonthly: subscriptionPlans.priceMonthly,
      priceYearly: subscriptionPlans.priceYearly,
      maxUsers: subscriptionPlans.maxUsers,
      maxDrivers: subscriptionPlans.maxDrivers,
      maxVehicles: subscriptionPlans.maxVehicles,
      maxPackages: subscriptionPlans.maxPackages,
      modules: subscriptionPlans.modules,
      isActive: subscriptionPlans.isActive,
      createdAt: subscriptionPlans.createdAt,
      agencyCount: count(agencySubscriptions.id)
    })
    .from(subscriptionPlans)
    .leftJoin(agencySubscriptions, eq(agencySubscriptions.planId, subscriptionPlans.id))
    .groupBy(subscriptionPlans.id)
    .orderBy(subscriptionPlans.name);
}

export async function createSubscriptionPlan(data: CreateSubscriptionPlanInput, performedById?: string) {
  const [plan] = await db
    .insert(subscriptionPlans)
    .values({ ...data, description: data.description || null, priceMonthly: toMoney(data.priceMonthly)!, priceYearly: toMoney(data.priceYearly)! })
    .returning();
  await writeAudit(db, { userId: performedById, action: "SUBSCRIPTION_PLAN_CREATED", entityType: "subscription_plan", entityId: plan.id, newValues: plan });
  return plan;
}

export async function updateSubscriptionPlan(id: string, data: UpdateSubscriptionPlanInput, performedById?: string) {
  const [plan] = await db
    .update(subscriptionPlans)
    .set({
      name: data.name,
      description: data.description || null,
      priceMonthly: toMoney(data.priceMonthly),
      priceYearly: toMoney(data.priceYearly),
      maxUsers: data.maxUsers,
      maxDrivers: data.maxDrivers,
      maxVehicles: data.maxVehicles,
      maxPackages: data.maxPackages,
      modules: data.modules,
      isActive: data.isActive,
      updatedAt: new Date()
    })
    .where(eq(subscriptionPlans.id, id))
    .returning();
  await writeAudit(db, { userId: performedById, action: "SUBSCRIPTION_PLAN_UPDATED", entityType: "subscription_plan", entityId: id, newValues: plan });
  return plan;
}

export async function deleteSubscriptionPlan(id: string, performedById?: string) {
  const [usage] = await db.select({ used: count(agencySubscriptions.id) }).from(agencySubscriptions).where(eq(agencySubscriptions.planId, id));
  if (numberValue(usage?.used) > 0) throw new Error("Cannot delete a subscription plan that is assigned to agencies.");
  await db.delete(subscriptionPlans).where(eq(subscriptionPlans.id, id));
  await writeAudit(db, { userId: performedById, action: "SUBSCRIPTION_PLAN_DELETED", entityType: "subscription_plan", entityId: id });
}

export async function toggleSubscriptionPlan(id: string, performedById?: string) {
  const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, id)).limit(1);
  if (!plan) throw new Error("Plan not found.");
  const [updated] = await db.update(subscriptionPlans).set({ isActive: !plan.isActive, updatedAt: new Date() }).where(eq(subscriptionPlans.id, id)).returning();
  await writeAudit(db, { userId: performedById, action: "SUBSCRIPTION_PLAN_TOGGLED", entityType: "subscription_plan", entityId: id, oldValues: { isActive: plan.isActive }, newValues: { isActive: updated.isActive } });
  return updated;
}

export async function getAuditLogs(filters: AuditLogFilters = {}) {
  const conditions = [];
  if (filters.agencyId) conditions.push(eq(auditLogs.agencyId, filters.agencyId));
  if (filters.userId) conditions.push(eq(auditLogs.userId, filters.userId));
  if (filters.action) conditions.push(like(auditLogs.action, `%${filters.action}%`));
  if (filters.entityType) conditions.push(eq(auditLogs.entityType, filters.entityType));
  if (filters.from) conditions.push(gte(auditLogs.createdAt, filters.from));
  if (filters.to) conditions.push(lte(auditLogs.createdAt, filters.to));
  return db
    .select({
      id: auditLogs.id,
      agencyId: auditLogs.agencyId,
      agencyName: agencies.name,
      userId: auditLogs.userId,
      userName: users.name,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      oldValues: auditLogs.oldValues,
      newValues: auditLogs.newValues,
      createdAt: auditLogs.createdAt
    })
    .from(auditLogs)
    .leftJoin(agencies, eq(auditLogs.agencyId, agencies.id))
    .leftJoin(users, eq(auditLogs.userId, users.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(auditLogs.createdAt))
    .limit(100);
}

export async function getBillingOverview() {
  const subscriptions = await db
    .select({
      agencyId: agencies.id,
      agencyName: agencies.name,
      agencyStatus: agencies.status,
      planName: subscriptionPlans.name,
      priceMonthly: subscriptionPlans.priceMonthly,
      subscriptionStatus: agencySubscriptions.status,
      trialEndsAt: agencySubscriptions.trialEndsAt,
      expiresAt: agencySubscriptions.expiresAt
    })
    .from(agencySubscriptions)
    .innerJoin(agencies, eq(agencySubscriptions.agencyId, agencies.id))
    .innerJoin(subscriptionPlans, eq(agencySubscriptions.planId, subscriptionPlans.id))
    .orderBy(desc(agencySubscriptions.createdAt));
  const [mrr] = await db
    .select({ value: sql<string>`coalesce(sum(${subscriptionPlans.priceMonthly}), 0)` })
    .from(agencySubscriptions)
    .innerJoin(subscriptionPlans, eq(agencySubscriptions.planId, subscriptionPlans.id))
    .where(inArray(agencySubscriptions.status, ["TRIAL", "ACTIVE"]));
  return { subscriptions, monthlyRecurringRevenue: numberValue(mrr?.value) };
}

export async function getGlobalReportStats() {
  const [topAgencyRevenue] = await db
    .select({ agencyName: agencies.name, revenue: sum(payments.amount) })
    .from(payments)
    .innerJoin(agencies, eq(payments.agencyId, agencies.id))
    .where(eq(payments.status, "PAID"))
    .groupBy(agencies.id)
    .orderBy(desc(sum(payments.amount)))
    .limit(1);
  const topAgenciesByBookings = await db
    .select({ agencyName: agencies.name, bookings: count(bookings.id) })
    .from(bookings)
    .innerJoin(agencies, eq(bookings.agencyId, agencies.id))
    .groupBy(agencies.id)
    .orderBy(desc(count(bookings.id)))
    .limit(10);
  return { topAgencyRevenue: topAgencyRevenue ?? null, topAgenciesByBookings };
}

export async function getPlatformSettings(): Promise<PlatformSettingsInput> {
  const [row] = await db.select().from(platformSettings).where(eq(platformSettings.key, "default")).limit(1);
  return { ...DEFAULT_PLATFORM_SETTINGS, ...(row?.value ?? {}) } as PlatformSettingsInput;
}

export async function updatePlatformSettings(data: PlatformSettingsInput, performedById?: string) {
  const [row] = await db
    .insert(platformSettings)
    .values({ key: "default", value: data })
    .onConflictDoUpdate({ target: platformSettings.key, set: { value: data, updatedAt: new Date() } })
    .returning();
  await writeAudit(db, { userId: performedById, action: "PLATFORM_SETTINGS_UPDATED", entityType: "platform_settings", entityId: row.id, newValues: data });
  return row;
}

export async function getRecentAgencies(limit = 6) {
  return db
    .select({
      id: agencies.id,
      name: agencies.name,
      ownerEmail: agencies.ownerEmail,
      city: agencies.city,
      status: agencies.status
    })
    .from(agencies)
    .where(isNull(agencies.deletedAt))
    .orderBy(desc(agencies.createdAt))
    .limit(limit);
}

export async function getPendingAgencies(limit = 8) {
  return db
    .select({
      id: agencies.id,
      name: agencies.name,
      ownerName: agencies.ownerName,
      ownerEmail: agencies.ownerEmail
    })
    .from(agencies)
    .where(and(eq(agencies.status, "PENDING"), isNull(agencies.deletedAt)))
    .orderBy(desc(agencies.createdAt))
    .limit(limit);
}

export async function getLatestPayments(limit = 8) {
  return db
    .select({ id: payments.id, agencyName: agencies.name, amount: payments.amount, status: payments.status, paymentDate: payments.paymentDate })
    .from(payments)
    .innerJoin(agencies, eq(payments.agencyId, agencies.id))
    .orderBy(desc(payments.paymentDate))
    .limit(limit);
}
