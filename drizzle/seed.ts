import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, pool } from "../src/db";
import {
  agencies,
  agencyModules,
  agencySubscriptions,
  moduleKeys,
  permissions,
  rolePermissions,
  roles,
  subscriptionPlans,
  users,
  type ModuleKey
} from "../src/db/schema";
import { PERMISSIONS } from "../src/features/permissions/permissions.constants";
import { DEFAULT_ROLE_PERMISSION_KEYS } from "../src/features/roles/roles.constants";

const addDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

async function upsertByKey<T extends Record<string, unknown>>(table: any, values: T, keyColumn: any, keyValue: string) {
  await db.insert(table).values(values).onDuplicateKeyUpdate({ set: values });
  const [row] = await db.select().from(table).where(eq(keyColumn, keyValue)).limit(1);
  return row;
}

async function main() {
  const adminPasswordHash = await bcrypt.hash("Admin@123", 12);

  await upsertByKey(
    users,
    {
      name: "TravelCRM Super Admin",
      email: "superadmin@travelcrm.com",
      mobile: "+919000000001",
      passwordHash: adminPasswordHash,
      userRole: "SUPER_ADMIN" as const,
      isActive: true
    },
    users.email,
    "superadmin@travelcrm.com"
  );

  const plans = [
    {
      name: "Starter",
      description: "For small agencies starting structured travel operations.",
      priceMonthly: "2499",
      priceYearly: "24990",
      maxUsers: 5,
      maxDrivers: 10,
      maxVehicles: 10,
      maxPackages: 25,
      modules: ["CRM", "LEADS", "PACKAGES", "BOOKINGS", "PAYMENTS", "NOTIFICATIONS"] as ModuleKey[],
      isActive: true
    },
    {
      name: "Professional",
      description: "For growing agencies with fleet, driver, itinerary, and expense workflows.",
      priceMonthly: "6999",
      priceYearly: "69990",
      maxUsers: 25,
      maxDrivers: 75,
      maxVehicles: 75,
      maxPackages: 250,
      modules: moduleKeys.filter((moduleKey) => moduleKey !== "GPS"),
      isActive: true
    },
    {
      name: "Enterprise",
      description: "Full SaaS suite for high-volume travel businesses.",
      priceMonthly: "19999",
      priceYearly: "199990",
      maxUsers: 250,
      maxDrivers: 1000,
      maxVehicles: 1000,
      maxPackages: 5000,
      modules: [...moduleKeys],
      isActive: true
    }
  ];

  for (const plan of plans) {
    await upsertByKey(subscriptionPlans, plan, subscriptionPlans.name, plan.name);
  }

  const moduleMap: Record<string, ModuleKey> = {
    DASHBOARD: "REPORTS",
    CUSTOMER: "CRM",
    LEAD: "LEADS",
    ROLE: "STAFF",
    SETTINGS: "STAFF",
    AUDIT: "REPORTS",
    DRIVER_PANEL: "DRIVERS"
  };

  for (const permission of PERMISSIONS) {
    const values = {
      key: permission.key,
      label: permission.label,
      module: moduleKeys.includes(permission.module as ModuleKey) ? (permission.module as ModuleKey) : moduleMap[permission.module] ?? "CRM",
      description: permission.description
    };
    await upsertByKey(permissions, values, permissions.key, permission.key);
  }

  const professionalPlan = await upsertByKey(
    subscriptionPlans,
    {
      name: "Professional",
      description: "For growing agencies with fleet, driver, itinerary, and expense workflows.",
      priceMonthly: "6999",
      priceYearly: "69990",
      maxUsers: 25,
      maxDrivers: 75,
      maxVehicles: 75,
      maxPackages: 250,
      modules: moduleKeys.filter((moduleKey) => moduleKey !== "GPS"),
      isActive: true
    },
    subscriptionPlans.name,
    "Professional"
  );

  const agency = await upsertByKey(
    agencies,
    {
      name: "Demo Travels",
      slug: "demo-agency",
      ownerName: "Aarav Mehta",
      ownerEmail: "owner@demoagency.com",
      ownerPhone: "+919876543210",
      businessEmail: "hello@demoagency.com",
      businessPhone: "+911141112222",
      address: "2nd Floor, Connaught Place",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      logoUrl: "https://images.unsplash.com/photo-1522199710521-72d69614c702?q=80&w=600&auto=format&fit=crop",
      status: "ACTIVE" as const,
      trialEndsAt: addDays(14),
      planExpiresAt: addDays(365)
    },
    agencies.slug,
    "demo-agency"
  );

  await db.insert(agencySubscriptions).values({
    agencyId: agency.id,
    planId: professionalPlan.id,
    status: "ACTIVE",
    trialEndsAt: addDays(14),
    expiresAt: addDays(365)
  });

  for (const moduleKey of moduleKeys) {
    await db.insert(agencyModules).values({ agencyId: agency.id, moduleKey, isEnabled: true }).onDuplicateKeyUpdate({ set: { isEnabled: true } });
  }

  const roleRows = ["Admin", "Manager", "Sales Staff", "Operations Staff", "Accountant", "Driver", "Read-only User"];
  for (const name of roleRows) {
    await db
      .insert(roles)
      .values({ agencyId: agency.id, name, description: `${name} role for Demo Travels`, isSystem: true })
      .onDuplicateKeyUpdate({ set: { description: `${name} role for Demo Travels`, isSystem: true } });
  }

  const seededRoles = await db.select().from(roles).where(eq(roles.agencyId, agency.id));
  const allPermissions = await db.select().from(permissions);
  const roleByName = Object.fromEntries(seededRoles.map((role) => [role.name, role]));

  for (const [roleName, keys] of Object.entries(DEFAULT_ROLE_PERMISSION_KEYS)) {
    const role = roleByName[roleName];
    if (!role) continue;
    for (const permission of allPermissions.filter((item) => keys.includes(item.key))) {
      await db.insert(rolePermissions).values({ roleId: role.id, permissionId: permission.id }).onDuplicateKeyUpdate({ set: { roleId: role.id } });
    }
  }

  await upsertByKey(
    users,
    {
      agencyId: agency.id,
      roleId: roleByName.Admin?.id,
      name: "Aarav Mehta",
      email: "admin@demoagency.com",
      mobile: "+919876543210",
      passwordHash: adminPasswordHash,
      userRole: "AGENCY_ADMIN" as const,
      isActive: true
    },
    users.email,
    "admin@demoagency.com"
  );

  console.log("Seed completed.");
  console.log("Super Admin: superadmin@travelcrm.com / Admin@123");
  console.log("Agency Admin: admin@demoagency.com / Admin@123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
