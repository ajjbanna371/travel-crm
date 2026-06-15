import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, pool } from "@/db";
import {
  activityLogs,
  agencies,
  agencyModules,
  agencySubscriptions,
  auditLogs,
  blogs,
  bookings,
  bookingAssignments,
  bookingCustomizations,
  customerDocuments,
  customers,
  customItineraries,
  driverDocuments,
  driverExpenses,
  drivers,
  fastagAccounts,
  fastagTransactions,
  fileAssets,
  gmailConnections,
  gmailLogs,
  gmailTemplates,
  gpsProviders,
  gpsVehicleMappings,
  itineraryDays,
  itineraryTemplates,
  itineraries,
  jobLogs,
  leadActivities,
  leadFollowUps,
  leadNotes,
  leads,
  notifications,
  packageAddons,
  packageDayActivities,
  packageDays,
  packageFoods,
  packageImages,
  packageNotes,
  packageStays,
  packageTransports,
  packages,
  payments,
  permissions,
  rolePermissions,
  roles,
  scheduledJobs,
  staffProfiles,
  subscriptionPlans,
  users,
  vehicleCategories,
  vehicleDocuments,
  vehicleMaintenances,
  vehicles,
  whatsappConnections,
  whatsappLogs,
  whatsappTemplates,
  type ModuleKey
} from "@/db/schema";
import { PERMISSIONS } from "@/features/permissions/permissions.constants";
import { DEFAULT_ROLE_PERMISSION_KEYS } from "@/features/roles/roles.constants";

const addDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const addHours = (hours: number) => {
  const date = new Date();
  date.setHours(date.getHours() + hours);
  return date;
};

const money = (value: number) => value.toFixed(2);

async function upsertByKey<T extends Record<string, unknown>>(table: any, values: T, keyColumn: any, keyValue: string) {
  await db.insert(table).values(values).onDuplicateKeyUpdate({ set: values });
  const [row] = await db.select().from(table).where(eq(keyColumn, keyValue)).limit(1);
  return row;
}

async function clearAgencyData(agencyId: string) {
  const tables = [
    fileAssets,
    whatsappLogs,
    gmailLogs,
    notifications,
    auditLogs,
    activityLogs,
    jobLogs,
    scheduledJobs,
    leadFollowUps,
    leadActivities,
    leadNotes,
    bookingAssignments,
    bookingCustomizations,
    payments,
    driverExpenses,
    itineraryDays,
    itineraries,
    packageDayActivities,
    packageFoods,
    packageStays,
    packageTransports,
    packageNotes,
    packageImages,
    packageAddons,
    packageDays,
    packages,
    itineraryTemplates,
    customItineraries,
    blogs,
    whatsappTemplates,
    whatsappConnections,
    gmailTemplates,
    gmailConnections,
    gpsVehicleMappings,
    gpsProviders,
    fastagTransactions,
    fastagAccounts,
    vehicleDocuments,
    driverDocuments,
    customerDocuments,
    vehicleMaintenances,
    vehicleCategories,
    bookings,
    leads,
    vehicles,
    drivers,
    staffProfiles,
    customers
  ];

  for (const table of tables) {
    await db.delete(table as any).where(eq((table as any).agencyId, agencyId));
  }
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
      modules: ["CRM", "LEADS", "STAFF", "DRIVERS", "VEHICLES", "PACKAGES", "ITINERARY", "BOOKINGS", "ASSIGNMENTS", "PAYMENTS", "EXPENSES", "REPORTS", "WHATSAPP", "GMAIL", "FASTAG", "GPS", "LANDING_PAGE", "BLOG", "GALLERY", "NOTIFICATIONS"] as ModuleKey[],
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
      module: moduleMap[permission.module] ?? (permission.module as ModuleKey),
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
      modules: ["CRM", "LEADS", "STAFF", "DRIVERS", "VEHICLES", "PACKAGES", "ITINERARY", "BOOKINGS", "ASSIGNMENTS", "PAYMENTS", "EXPENSES", "REPORTS", "WHATSAPP", "GMAIL", "FASTAG", "GPS", "LANDING_PAGE", "BLOG", "GALLERY", "NOTIFICATIONS"] as ModuleKey[],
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

  await db.delete(agencySubscriptions).where(eq(agencySubscriptions.agencyId, agency.id));
  await db.insert(agencySubscriptions).values({
    agencyId: agency.id,
    planId: professionalPlan.id,
    status: "ACTIVE",
    trialEndsAt: addDays(14),
    expiresAt: addDays(365)
  });

  for (const moduleKey of ["CRM", "LEADS", "STAFF", "DRIVERS", "VEHICLES", "PACKAGES", "ITINERARY", "BOOKINGS", "ASSIGNMENTS", "PAYMENTS", "EXPENSES", "REPORTS", "WHATSAPP", "GMAIL", "FASTAG", "GPS", "LANDING_PAGE", "BLOG", "GALLERY", "NOTIFICATIONS"] as ModuleKey[]) {
    await db.insert(agencyModules).values({ agencyId: agency.id, moduleKey, isEnabled: true }).onDuplicateKeyUpdate({ set: { isEnabled: true } });
  }

  await clearAgencyData(agency.id);

  const roleNames = ["Admin", "Manager", "Sales Staff", "Operations Staff", "Accountant", "Driver", "Read-only User"];
  for (const name of roleNames) {
    await db.insert(roles).values({ agencyId: agency.id, name, description: `${name} role for Demo Travels`, isSystem: true }).onDuplicateKeyUpdate({ set: { description: `${name} role for Demo Travels`, isSystem: true } });
  }

  const seededRoles = await db.select().from(roles).where(eq(roles.agencyId, agency.id));
  const allPermissions = await db.select().from(permissions);
  const roleByName: Record<string, (typeof seededRoles)[number]> = Object.fromEntries(seededRoles.map((role: (typeof seededRoles)[number]) => [role.name, role]));

  for (const [roleName, keys] of Object.entries(DEFAULT_ROLE_PERMISSION_KEYS) as Array<[string, readonly string[]]>) {
    const role = roleByName[roleName];
    if (!role) continue;
    for (const permission of allPermissions.filter((item: (typeof allPermissions)[number]) => keys.includes(item.key))) {
      await db.insert(rolePermissions).values({ roleId: role.id, permissionId: permission.id }).onDuplicateKeyUpdate({ set: { roleId: role.id } });
    }
  }

  const adminUser = await upsertByKey(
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

  const salesUser = await upsertByKey(
    users,
    {
      agencyId: agency.id,
      roleId: roleByName["Sales Staff"]?.id,
      name: "Neha Sharma",
      email: "sales@demoagency.com",
      mobile: "+919876543211",
      passwordHash: adminPasswordHash,
      userRole: "STAFF" as const,
      isActive: true
    },
    users.email,
    "sales@demoagency.com"
  );

  const opsUser = await upsertByKey(
    users,
    {
      agencyId: agency.id,
      roleId: roleByName["Operations Staff"]?.id,
      name: "Rohan Verma",
      email: "ops@demoagency.com",
      mobile: "+919876543212",
      passwordHash: adminPasswordHash,
      userRole: "STAFF" as const,
      isActive: true
    },
    users.email,
    "ops@demoagency.com"
  );

  const accountantUser = await upsertByKey(
    users,
    {
      agencyId: agency.id,
      roleId: roleByName.Accountant?.id,
      name: "Priya Nair",
      email: "accounts@demoagency.com",
      mobile: "+919876543213",
      passwordHash: adminPasswordHash,
      userRole: "STAFF" as const,
      isActive: true
    },
    users.email,
    "accounts@demoagency.com"
  );

  const driverOneUser = await upsertByKey(
    users,
    {
      agencyId: agency.id,
      roleId: roleByName.Driver?.id,
      name: "Imran Khan",
      email: "driver1@demoagency.com",
      mobile: "+919876543214",
      passwordHash: adminPasswordHash,
      userRole: "DRIVER" as const,
      isActive: true
    },
    users.email,
    "driver1@demoagency.com"
  );

  const driverTwoUser = await upsertByKey(
    users,
    {
      agencyId: agency.id,
      roleId: roleByName.Driver?.id,
      name: "Salman Ali",
      email: "driver2@demoagency.com",
      mobile: "+919876543215",
      passwordHash: adminPasswordHash,
      userRole: "DRIVER" as const,
      isActive: true
    },
    users.email,
    "driver2@demoagency.com"
  );

  await db.insert(staffProfiles).values([
    { agencyId: agency.id, userId: salesUser.id, department: "Sales", assignedBranch: "Delhi", status: "active" },
    { agencyId: agency.id, userId: opsUser.id, department: "Operations", assignedBranch: "Delhi", status: "active" },
    { agencyId: agency.id, userId: accountantUser.id, department: "Accounts", assignedBranch: "Delhi", status: "active" }
  ]).onDuplicateKeyUpdate({ set: { department: "Sales", assignedBranch: "Delhi", status: "active" } });

  const customerRows = [];
  for (const data of [
    {
      name: "Rahul Jain",
      mobile: "+919800000101",
      whatsapp: "+919800000101",
      email: "rahul@example.com",
      address: "Lajpat Nagar",
      city: "Delhi",
      state: "Delhi",
      country: "India",
      customerType: "FAMILY" as const,
      leadSource: "REFERRAL" as const,
      status: "INTERESTED" as const,
      notes: "Looking for a North India family trip."
    },
    {
      name: "Sana Shaikh",
      mobile: "+919800000102",
      whatsapp: "+919800000102",
      email: "sana@example.com",
      address: "Andheri West",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      customerType: "CORPORATE" as const,
      leadSource: "WEBSITE" as const,
      status: "NEW" as const,
      notes: "Requested a business travel quotation."
    },
    {
      name: "Arjun Patel",
      mobile: "+919800000103",
      whatsapp: "+919800000103",
      email: "arjun@example.com",
      address: "Satellite",
      city: "Ahmedabad",
      state: "Gujarat",
      country: "India",
      customerType: "INDIVIDUAL" as const,
      leadSource: "WHATSAPP" as const,
      status: "FOLLOW_UP" as const,
      notes: "Prefers luxury cab options."
    }
  ]) {
    const [row] = await db.insert(customers).values({ agencyId: agency.id, ...data }).returning();
    customerRows.push(row);
  }
  const [cust1, cust2, cust3] = customerRows;

  const [driverOne] = await db.insert(drivers).values({
    agencyId: agency.id,
    userId: driverOneUser.id,
    name: "Imran Khan",
    mobile: "+919876543214",
    whatsapp: "+919876543214",
    email: "driver1@demoagency.com",
    address: "South Delhi",
    licenseNumber: "DL-142020-1001",
    licenseExpiryDate: addDays(365),
    idProofUrl: "https://example.com/driver1-id.pdf",
    salaryCommissionType: "commission",
    emergencyContact: "+919800000201",
    status: "AVAILABLE"
  }).returning();

  const [driverTwo] = await db.insert(drivers).values({
    agencyId: agency.id,
    userId: driverTwoUser.id,
    name: "Salman Ali",
    mobile: "+919876543215",
    whatsapp: "+919876543215",
    email: "driver2@demoagency.com",
    address: "Noida",
    licenseNumber: "UP-152021-1002",
    licenseExpiryDate: addDays(240),
    idProofUrl: "https://example.com/driver2-id.pdf",
    salaryCommissionType: "fixed",
    emergencyContact: "+919800000202",
    status: "ON_LEAVE"
  }).returning();

  const [sedanCategory] = await db.insert(vehicleCategories).values({
    agencyId: agency.id,
    name: "Sedan Deluxe",
    vehicleType: "SEDAN",
    seatingCapacity: 4,
    baseRate: money(1800),
    perKmRate: money(14),
    perDayRate: money(2200),
    isActive: true
  }).returning();

  const [suvCategory] = await db.insert(vehicleCategories).values({
    agencyId: agency.id,
    name: "SUV Comfort",
    vehicleType: "SUV",
    seatingCapacity: 6,
    baseRate: money(2400),
    perKmRate: money(18),
    perDayRate: money(3200),
    isActive: true
  }).returning();

  const [vehicleOne] = await db.insert(vehicles).values({
    agencyId: agency.id,
    vehicleCategoryId: sedanCategory.id,
    name: "Honda City",
    number: "DL01AB1234",
    vehicleType: "SEDAN",
    seatingCapacity: 4,
    fuelType: "DIESEL",
    insuranceExpiry: addDays(220),
    pollutionExpiry: addDays(90),
    fitnessExpiry: addDays(180),
    permitExpiry: addDays(365),
    currentDriverId: driverOne.id,
    status: "ASSIGNED"
  }).returning();

  const [vehicleTwo] = await db.insert(vehicles).values({
    agencyId: agency.id,
    vehicleCategoryId: suvCategory.id,
    name: "Toyota Innova",
    number: "DL01CD5678",
    vehicleType: "SUV",
    seatingCapacity: 6,
    fuelType: "DIESEL",
    insuranceExpiry: addDays(180),
    pollutionExpiry: addDays(120),
    fitnessExpiry: addDays(210),
    permitExpiry: addDays(300),
    currentDriverId: driverTwo.id,
    status: "AVAILABLE"
  }).returning();

  await db.update(drivers).set({ assignedVehicleId: vehicleOne.id, updatedAt: new Date() }).where(eq(drivers.id, driverOne.id));
  await db.update(drivers).set({ assignedVehicleId: vehicleTwo.id, updatedAt: new Date() }).where(eq(drivers.id, driverTwo.id));

  const [goaPackage] = await db.insert(packages).values({
    agencyId: agency.id,
    title: "Goa Beach Escape",
    slug: "goa-beach-escape",
    destination: "Goa",
    category: "WEEKEND",
    duration: "4 Days / 3 Nights",
    days: 4,
    nights: 3,
    startingPrice: money(18999),
    finalPrice: money(24999),
    discount: money(2000),
    bannerImageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop",
    shortDescription: "A relaxed beach package with transport, hotel, and sightseeing.",
    fullDescription: "Perfect for families and couples wanting beaches, forts, and island time.",
    inclusions: ["Hotel stay", "Airport pickup", "Sightseeing", "Breakfast"],
    exclusions: ["Flights", "Personal expenses"],
    termsAndConditions: "Seasonal availability applies.",
    cancellationPolicy: "Free cancellation up to 7 days before travel.",
    availableDates: ["2026-06-20", "2026-07-05", "2026-08-10"],
    status: "PUBLISHED",
    isFeatured: true
  }).returning();

  const [keralaPackage] = await db.insert(packages).values({
    agencyId: agency.id,
    title: "Kerala Premium",
    slug: "kerala-premium",
    destination: "Kerala",
    category: "FAMILY",
    duration: "6 Days / 5 Nights",
    days: 6,
    nights: 5,
    startingPrice: money(28999),
    finalPrice: money(38999),
    discount: money(3000),
    bannerImageUrl: "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?q=80&w=1200&auto=format&fit=crop",
    shortDescription: "Backwaters, houseboats, and hill stations.",
    fullDescription: "A premium family trip with a dedicated vehicle and guided itinerary.",
    inclusions: ["Hotel stay", "Cab", "Breakfast and dinner", "Houseboat cruise"],
    exclusions: ["Airfare", "Extra activities"],
    termsAndConditions: "Houseboat allocation subject to availability.",
    cancellationPolicy: "Partial refund available based on date.",
    availableDates: ["2026-06-28", "2026-07-14", "2026-08-21"],
    status: "PUBLISHED",
    isFeatured: false
  }).returning();

  const packageDaysByPackage: Record<string, string[]> = {};
  for (const [pkg, days] of [
    [goaPackage, [
      { dayNumber: 1, title: "Arrival and beach check-in", city: "Goa", location: "North Goa", description: "Pickup, hotel check-in, evening beach walk." },
      { dayNumber: 2, title: "South Goa sightseeing", city: "Goa", location: "South Goa", description: "Churches, forts, and sunset cruise." }
    ]],
    [keralaPackage, [
      { dayNumber: 1, title: "Arrival and city transfer", city: "Kochi", location: "Fort Kochi", description: "Airport pickup and heritage walk." },
      { dayNumber: 2, title: "Munnar hill drive", city: "Munnar", location: "Tea gardens", description: "Scenic transfer and resort check-in." }
    ]]
  ] as const) {
    packageDaysByPackage[pkg.id] = [];
    for (const day of days) {
      const [packageDay] = await db.insert(packageDays).values({
        agencyId: agency.id,
        packageId: pkg.id,
        dayNumber: day.dayNumber,
        title: day.title,
        city: day.city,
        location: day.location,
        startTime: "09:00",
        endTime: "18:00",
        description: day.description,
        images: ["https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop"],
        videos: [],
        sortOrder: day.dayNumber
      }).returning();
      packageDaysByPackage[pkg.id].push(packageDay.id);

      await db.insert(packageDayActivities).values([
        {
          agencyId: agency.id,
          packageDayId: packageDay.id,
          name: "Sightseeing",
          type: "Tour",
          startTime: "10:00",
          endTime: "13:00",
          location: day.location,
          price: money(0),
          description: "Core sightseeing activity.",
          isIncluded: true,
          imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop",
          sortOrder: 1
        },
        {
          agencyId: agency.id,
          packageDayId: packageDay.id,
          name: "Optional upgrade",
          type: "Add-on",
          startTime: "15:00",
          endTime: "17:00",
          location: day.location,
          price: money(1200),
          description: "Optional premium activity.",
          isIncluded: false,
          imageUrl: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?q=80&w=800&auto=format&fit=crop",
          sortOrder: 2
        }
      ]);

      await db.insert(packageStays).values({
        agencyId: agency.id,
        packageDayId: packageDay.id,
        hotelName: `${pkg.destination} Grand Resort`,
        hotelCategory: "4 Star",
        roomType: "Deluxe Room",
        checkInTime: "14:00",
        checkOutTime: "11:00",
        isIncluded: true,
        images: ["https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=800&auto=format&fit=crop"]
      });

      await db.insert(packageFoods).values({
        agencyId: agency.id,
        packageDayId: packageDay.id,
        breakfastIncluded: true,
        lunchIncluded: true,
        dinnerIncluded: true,
        snacksIncluded: false,
        customFoodNotes: "Veg and Jain options available on request"
      });

      await db.insert(packageTransports).values({
        agencyId: agency.id,
        packageDayId: packageDay.id,
        pickupLocation: pkg.destination === "Goa" ? "Airport" : "Railway Station",
        dropLocation: day.location,
        vehicleCategoryId: pkg.destination === "Goa" ? sedanCategory.id : suvCategory.id,
        distance: pkg.destination === "Goa" ? "42.00" : "96.50",
        approxTravelTime: pkg.destination === "Goa" ? "1h 30m" : "3h 45m"
      });

      await db.insert(packageNotes).values({
        agencyId: agency.id,
        packageDayId: packageDay.id,
        specialInstructions: "Carry ID proof",
        customerNotes: "Reach pickup point 15 minutes before departure",
        internalAdminNotes: "Demonstrates package workflow"
      });
    }
  }

  await db.insert(packageAddons).values([
    { agencyId: agency.id, packageId: goaPackage.id, title: "Dinner cruise", type: "ACTIVITY", description: "Mandovi river dinner cruise", price: money(1800), isActive: true },
    { agencyId: agency.id, packageId: keralaPackage.id, title: "Houseboat upgrade", type: "ROOM", description: "Premium upper deck houseboat", price: money(4200), isActive: true }
  ]);

  await db.insert(packageImages).values([
    { agencyId: agency.id, packageId: goaPackage.id, imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop", altText: "Goa beach", sortOrder: 1 },
    { agencyId: agency.id, packageId: goaPackage.id, imageUrl: "https://images.unsplash.com/photo-1519046904884-53103b34b206?q=80&w=1200&auto=format&fit=crop", altText: "Goa sunset", sortOrder: 2 },
    { agencyId: agency.id, packageId: keralaPackage.id, imageUrl: "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?q=80&w=1200&auto=format&fit=crop", altText: "Kerala backwaters", sortOrder: 1 },
    { agencyId: agency.id, packageId: keralaPackage.id, imageUrl: "https://images.unsplash.com/photo-1505921247101-b6f0c8b7a4c7?q=80&w=1200&auto=format&fit=crop", altText: "Kerala hills", sortOrder: 2 }
  ]);

  const [goaTemplate] = await db.insert(itineraryTemplates).values({
    agencyId: agency.id,
    name: "Goa Beach 4D Template",
    description: "Template built from Goa Beach Escape",
    sourcePackageId: goaPackage.id,
    data: { packageId: goaPackage.id, days: packageDaysByPackage[goaPackage.id] }
  }).returning();

  const [keralaTemplate] = await db.insert(itineraryTemplates).values({
    agencyId: agency.id,
    name: "Kerala Premium 6D Template",
    description: "Template built from Kerala Premium",
    sourcePackageId: keralaPackage.id,
    data: { packageId: keralaPackage.id, days: packageDaysByPackage[keralaPackage.id] }
  }).returning();

  const [customItineraryOne] = await db.insert(customItineraries).values({
    agencyId: agency.id,
    title: "Rahul Jain Goa Custom Itinerary",
    slug: "rahul-jain-goa-custom-itinerary",
    category: "Family",
    metaTitle: "Goa custom plan for Rahul",
    metaDescription: "Editable custom itinerary prepared for Rahul Jain.",
    duration: "4 Days / 3 Nights",
    destinationCovered: "Goa",
    status: "READY",
    coverImageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop",
    data: { packageId: goaPackage.id, packageTitle: goaPackage.title, templateId: goaTemplate.id, days: packageDaysByPackage[goaPackage.id] },
    createdById: adminUser.id
  }).returning();

  const [customItineraryTwo] = await db.insert(customItineraries).values({
    agencyId: agency.id,
    title: "Sana Shaikh Kerala Executive Itinerary",
    slug: "sana-shaikh-kerala-executive-itinerary",
    category: "Corporate",
    metaTitle: "Kerala executive plan for Sana",
    metaDescription: "Business travel itinerary with luxury cab and premium hotel.",
    duration: "6 Days / 5 Nights",
    destinationCovered: "Kerala",
    status: "SENT",
    coverImageUrl: "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?q=80&w=1200&auto=format&fit=crop",
    data: { packageId: keralaPackage.id, packageTitle: keralaPackage.title, templateId: keralaTemplate.id, days: packageDaysByPackage[keralaPackage.id] },
    createdById: opsUser.id
  }).returning();

  const leadRows = [];
  for (const data of [
    {
      name: "Rahul Jain",
      phone: cust1.mobile,
      whatsapp: cust1.whatsapp,
      email: cust1.email,
      destination: "Goa",
      travelDate: addDays(18),
      persons: 4,
      adults: 2,
      children: 2,
      budget: money(42000),
      source: "REFERRAL" as const,
      assignedStaffId: salesUser.id,
      status: "FOLLOW_UP" as const,
      followUpDate: addHours(6),
      notes: "Interested in Goa family package"
    },
    {
      name: "Sana Shaikh",
      phone: cust2.mobile,
      whatsapp: cust2.whatsapp,
      email: cust2.email,
      destination: "Kerala",
      travelDate: addDays(28),
      persons: 2,
      adults: 2,
      children: 0,
      budget: money(62000),
      source: "WEBSITE" as const,
      assignedStaffId: opsUser.id,
      status: "QUOTATION_CREATED" as const,
      followUpDate: addDays(1),
      notes: "Needs GST invoice and executive travel details"
    },
    {
      name: "Arjun Patel",
      phone: cust3.mobile,
      whatsapp: cust3.whatsapp,
      email: cust3.email,
      destination: "Rajasthan",
      travelDate: addDays(35),
      persons: 3,
      adults: 2,
      children: 1,
      budget: money(54000),
      source: "WHATSAPP" as const,
      assignedStaffId: salesUser.id,
      status: "CONTACTED" as const,
      followUpDate: addDays(-1),
      notes: "Prefers luxury cab and full itinerary"
    }
  ]) {
    const [row] = await db.insert(leads).values({ agencyId: agency.id, ...data }).returning();
    leadRows.push(row);
  }
  const [leadOne, leadTwo, leadThree] = leadRows;

  await db.insert(leadNotes).values([
    { agencyId: agency.id, leadId: leadOne.id, userId: salesUser.id, note: "Called customer and shared package summary." },
    { agencyId: agency.id, leadId: leadTwo.id, userId: opsUser.id, note: "Sent corporate quotation PDF." },
    { agencyId: agency.id, leadId: leadThree.id, userId: salesUser.id, note: "Waiting for budget approval." }
  ]);

  await db.insert(leadActivities).values([
    { agencyId: agency.id, leadId: leadOne.id, userId: salesUser.id, action: "LEAD_CREATED", description: "Lead created from referral", metadata: { source: "REFERRAL" } },
    { agencyId: agency.id, leadId: leadOne.id, userId: salesUser.id, action: "LEAD_FOLLOWUP_SCHEDULED", description: "Follow-up scheduled for today evening", metadata: { followUpAt: addHours(6).toISOString() } },
    { agencyId: agency.id, leadId: leadTwo.id, userId: opsUser.id, action: "LEAD_QUOTATION_SENT", description: "Quotation sent via email", metadata: { packageId: keralaPackage.id } }
  ]);

  await db.insert(leadFollowUps).values([
    { agencyId: agency.id, leadId: leadOne.id, assignedToId: salesUser.id, title: "Call Rahul about Goa plan", notes: "Confirm travel dates and room type", followUpAt: addHours(6), isCompleted: false },
    { agencyId: agency.id, leadId: leadTwo.id, assignedToId: opsUser.id, title: "Send revised Kerala quotation", notes: "Include airport transfer and GST invoice", followUpAt: addDays(-1), isCompleted: false },
    { agencyId: agency.id, leadId: leadThree.id, assignedToId: salesUser.id, title: "Check approval status", notes: "Follow up after budget discussion", followUpAt: addDays(2), isCompleted: true, completedAt: addDays(-1) }
  ]);

  const [bookingOne] = await db.insert(bookings).values({
    agencyId: agency.id,
    bookingNumber: "BK-2026-0001",
    customerId: cust1.id,
    packageId: goaPackage.id,
    travelDate: addDays(18),
    returnDate: addDays(22),
    passengers: 4,
    adults: 2,
    children: 2,
    pickupLocation: "Delhi Airport",
    dropLocation: "Goa Hotel",
    selectedVehicleCategoryId: sedanCategory.id,
    assignedVehicleId: vehicleOne.id,
    assignedDriverId: driverOne.id,
    assignedStaffId: salesUser.id,
    bookingAmount: money(42000),
    advanceAmount: money(10000),
    pendingAmount: money(32000),
    paymentStatus: "PARTIAL",
    bookingStatus: "ASSIGNED",
    tripStatus: "ON_THE_WAY",
    finalItineraryId: customItineraryOne.id,
    notes: "Demo booking with package, itinerary, driver, and vehicle"
  }).returning();

  const [bookingTwo] = await db.insert(bookings).values({
    agencyId: agency.id,
    bookingNumber: "BK-2026-0002",
    customerId: cust2.id,
    packageId: keralaPackage.id,
    travelDate: addDays(28),
    returnDate: addDays(33),
    passengers: 2,
    adults: 2,
    children: 0,
    pickupLocation: "Kochi Airport",
    dropLocation: "Munnar Resort",
    selectedVehicleCategoryId: suvCategory.id,
    assignedVehicleId: vehicleTwo.id,
    assignedDriverId: driverTwo.id,
    assignedStaffId: opsUser.id,
    bookingAmount: money(62000),
    advanceAmount: money(62000),
    pendingAmount: money(0),
    paymentStatus: "PAID",
    bookingStatus: "COMPLETED",
    tripStatus: "TRIP_COMPLETED",
    finalItineraryId: customItineraryTwo.id,
    notes: "Completed booking used to show finished workflows"
  }).returning();

  const [bookingThree] = await db.insert(bookings).values({
    agencyId: agency.id,
    bookingNumber: "BK-2026-0003",
    customerId: cust3.id,
    packageId: null,
    travelDate: addDays(35),
    returnDate: addDays(40),
    passengers: 3,
    adults: 2,
    children: 1,
    pickupLocation: "Ahmedabad",
    dropLocation: "Jaipur",
    selectedVehicleCategoryId: suvCategory.id,
    assignedVehicleId: null,
    assignedDriverId: null,
    assignedStaffId: salesUser.id,
    bookingAmount: money(54000),
    advanceAmount: money(0),
    pendingAmount: money(54000),
    paymentStatus: "PENDING",
    bookingStatus: "QUOTATION_SENT",
    tripStatus: "NOT_STARTED",
    finalItineraryId: null,
    notes: "Unassigned inquiry to show booking pipeline"
  }).returning();

  await db.insert(bookingCustomizations).values([
    {
      agencyId: agency.id,
      bookingId: bookingOne.id,
      requestType: "ROOM_UPGRADE",
      requestDetails: { roomType: "Deluxe Sea View", adults: 2, children: 2, vehicleTypePreference: "SEDAN" },
      adminResponse: "Upgraded to sea view package",
      priceChange: money(3000),
      status: "APPROVED"
    },
    {
      agencyId: agency.id,
      bookingId: bookingTwo.id,
      requestType: "HOUSEBOAT_UPGRADE",
      requestDetails: { roomType: "Premium Houseboat", adults: 2, children: 0, vehicleTypePreference: "SUV" },
      adminResponse: "Included premium houseboat",
      priceChange: money(5000),
      status: "MODIFIED"
    }
  ]);

  await db.insert(bookingAssignments).values([
    { agencyId: agency.id, bookingId: bookingOne.id, driverId: driverOne.id, vehicleId: vehicleOne.id, staffId: salesUser.id, status: "ACCEPTED", assignedAt: addDays(-1), changedAt: addDays(-1), notes: "Accepted by driver panel" },
    { agencyId: agency.id, bookingId: bookingTwo.id, driverId: driverTwo.id, vehicleId: vehicleTwo.id, staffId: opsUser.id, status: "REJECTED", assignedAt: addDays(-2), changedAt: addDays(-2), notes: "Rejected due to schedule conflict" },
    { agencyId: agency.id, bookingId: bookingThree.id, driverId: null, vehicleId: null, staffId: salesUser.id, status: "ASSIGNED", assignedAt: addHours(-2), notes: "Awaiting driver assignment" }
  ]);

  await db.insert(payments).values([
    { agencyId: agency.id, bookingId: bookingOne.id, amount: money(10000), mode: "UPI", status: "PAID", transactionId: "UPI-TRX-1001", paymentDate: addDays(-1), notes: "Advance received" },
    { agencyId: agency.id, bookingId: bookingOne.id, amount: money(5000), mode: "BANK_TRANSFER", status: "PARTIAL", transactionId: "NEFT-TRX-1002", paymentDate: addHours(-6), notes: "Second installment" },
    { agencyId: agency.id, bookingId: bookingTwo.id, amount: money(62000), mode: "CARD", status: "PAID", transactionId: "CARD-TRX-2001", paymentDate: addDays(-3), notes: "Full settlement" },
    { agencyId: agency.id, bookingId: bookingThree.id, amount: money(0), mode: "CASH", status: "PENDING", transactionId: null, paymentDate: addHours(-2), notes: "Awaiting payment" }
  ]);

  await db.insert(itineraries).values([
    {
      agencyId: agency.id,
      bookingId: bookingOne.id,
      title: `Final itinerary ${bookingOne.bookingNumber}`,
      customerSnapshot: { customerId: cust1.id, customerName: cust1.name },
      packageSnapshot: { packageId: goaPackage.id, packageTitle: goaPackage.title },
      bookingSnapshot: { bookingId: bookingOne.id, bookingNumber: bookingOne.bookingNumber },
      driverSnapshot: { driverId: driverOne.id, driverName: driverOne.name },
      vehicleSnapshot: { vehicleId: vehicleOne.id, vehicleNumber: vehicleOne.number },
      paymentSnapshot: { paid: 15000, pending: 27000 },
      pdfUrl: `/generated/itineraries/${bookingOne.id}.pdf`,
      generatedAt: addHours(-4)
    },
    {
      agencyId: agency.id,
      bookingId: bookingTwo.id,
      title: `Final itinerary ${bookingTwo.bookingNumber}`,
      customerSnapshot: { customerId: cust2.id, customerName: cust2.name },
      packageSnapshot: { packageId: keralaPackage.id, packageTitle: keralaPackage.title },
      bookingSnapshot: { bookingId: bookingTwo.id, bookingNumber: bookingTwo.bookingNumber },
      driverSnapshot: { driverId: driverTwo.id, driverName: driverTwo.name },
      vehicleSnapshot: { vehicleId: vehicleTwo.id, vehicleNumber: vehicleTwo.number },
      paymentSnapshot: { paid: 62000, pending: 0 },
      pdfUrl: `/generated/itineraries/${bookingTwo.id}.pdf`,
      generatedAt: addDays(-2)
    }
  ]);

  const itineraryOne = (await db.select().from(itineraries).where(eq(itineraries.bookingId, bookingOne.id)).limit(1))[0];
  const itineraryTwo = (await db.select().from(itineraries).where(eq(itineraries.bookingId, bookingTwo.id)).limit(1))[0];

  await db.insert(itineraryDays).values([
    { agencyId: agency.id, itineraryId: itineraryOne.id, dayNumber: 1, data: { title: "Arrival", city: "Goa", activities: ["Airport pickup", "Hotel check-in"] } },
    { agencyId: agency.id, itineraryId: itineraryOne.id, dayNumber: 2, data: { title: "South Goa", city: "Goa", activities: ["Fort visit", "Cruise"] } },
    { agencyId: agency.id, itineraryId: itineraryTwo.id, dayNumber: 1, data: { title: "Arrival", city: "Kochi", activities: ["Airport pickup", "Heritage walk"] } },
    { agencyId: agency.id, itineraryId: itineraryTwo.id, dayNumber: 2, data: { title: "Munnar", city: "Munnar", activities: ["Tea gardens", "Resort check-in"] } }
  ]);

  await db.insert(vehicleMaintenances).values([
    { agencyId: agency.id, vehicleId: vehicleOne.id, title: "Oil service", description: "Routine maintenance", amount: money(4200), serviceDate: addDays(-10), nextServiceDate: addDays(40) },
    { agencyId: agency.id, vehicleId: vehicleTwo.id, title: "Brake check", description: "Brake pads replaced", amount: money(6800), serviceDate: addDays(-6), nextServiceDate: addDays(55) }
  ]);

  await db.insert(driverDocuments).values([
    { agencyId: agency.id, driverId: driverOne.id, title: "Driving License", fileUrl: "https://example.com/driver1-license.pdf" },
    { agencyId: agency.id, driverId: driverTwo.id, title: "Identity Proof", fileUrl: "https://example.com/driver2-id.pdf" }
  ]);

  await db.insert(vehicleDocuments).values([
    { agencyId: agency.id, vehicleId: vehicleOne.id, title: "RC Book", fileUrl: "https://example.com/vehicle1-rc.pdf" },
    { agencyId: agency.id, vehicleId: vehicleTwo.id, title: "Insurance", fileUrl: "https://example.com/vehicle2-insurance.pdf" }
  ]);

  await db.insert(customerDocuments).values([
    { agencyId: agency.id, customerId: cust1.id, title: "Aadhaar", fileUrl: "https://example.com/customer1-id.pdf", fileType: "PDF" },
    { agencyId: agency.id, customerId: cust2.id, title: "GST Letter", fileUrl: "https://example.com/customer2-gst.pdf", fileType: "PDF" }
  ]);

  const [fastagOne] = await db.insert(fastagAccounts).values({
    agencyId: agency.id,
    vehicleId: vehicleOne.id,
    fastagId: "FASTAG-DL01AB1234",
    provider: "HDFC FASTag",
    currentBalance: money(420),
    lastSyncedAt: addHours(-2),
    isActive: true
  }).returning();

  const [fastagTwo] = await db.insert(fastagAccounts).values({
    agencyId: agency.id,
    vehicleId: vehicleTwo.id,
    fastagId: "FASTAG-DL01CD5678",
    provider: "ICICI FASTag",
    currentBalance: money(1820),
    lastSyncedAt: addHours(-4),
    isActive: true
  }).returning();

  await db.insert(fastagTransactions).values([
    { agencyId: agency.id, fastagAccountId: fastagOne.id, vehicleId: vehicleOne.id, amount: money(350), tollPlaza: "Kundli Toll Plaza", transactionDate: addHours(-6), providerTransactionId: "FASTAG-1001", rawPayload: { paymentMode: "FASTAG_DEDUCTION", driverName: "Imran Khan", notes: "Auto deduction" } },
    { agencyId: agency.id, fastagAccountId: fastagOne.id, vehicleId: vehicleOne.id, amount: money(250), tollPlaza: "Panipat Toll Plaza", transactionDate: addHours(-2), providerTransactionId: "FASTAG-1002", rawPayload: { paymentMode: "DRIVER_PAID", driverName: "Imran Khan", notes: "FASTag unavailable" } },
    { agencyId: agency.id, fastagAccountId: fastagTwo.id, vehicleId: vehicleTwo.id, amount: money(180), tollPlaza: "Vadodara Toll Plaza", transactionDate: addDays(-1), providerTransactionId: "FASTAG-2001", rawPayload: { paymentMode: "FASTAG_DEDUCTION", driverName: "Salman Ali", notes: "Toll plaza deduction" } }
  ]);

  const [gpsProvider] = await db.insert(gpsProviders).values({
    agencyId: agency.id,
    name: "Demo GPS",
    apiBaseUrl: "https://gps.example.com/api",
    apiKeyEncrypted: "encrypted-demo-key",
    isActive: true
  }).returning();

  await db.insert(gpsVehicleMappings).values([
    { agencyId: agency.id, vehicleId: vehicleOne.id, providerId: gpsProvider.id, deviceId: "GPS-DEVICE-1001", lastLatitude: "28.6139390", lastLongitude: "77.2090210", lastSpeed: "42.00", lastLocationAt: addHours(-1), rawPayload: { status: "moving" } },
    { agencyId: agency.id, vehicleId: vehicleTwo.id, providerId: gpsProvider.id, deviceId: "GPS-DEVICE-1002", lastLatitude: "26.9124340", lastLongitude: "75.7872700", lastSpeed: "0.00", lastLocationAt: addHours(-3), rawPayload: { status: "idle" } }
  ]);

  await db.insert(whatsappConnections).values({
    agencyId: agency.id,
    businessName: "Demo Travels",
    phoneNumber: "+911141112222",
    phoneNumberId: "wa-phone-1001",
    businessAccountId: "wa-business-1001",
    accessToken: "demo-whatsapp-token",
    webhookVerifyToken: "demo-webhook-token",
    status: "CONNECTED",
    connectedAt: addDays(-30)
  }).onDuplicateKeyUpdate({ set: { status: "CONNECTED", connectedAt: addDays(-30), disconnectedAt: null, updatedAt: new Date() } });

  await db.insert(whatsappTemplates).values([
    { agencyId: agency.id, name: "Booking Confirmation", templateKey: "booking_confirmation", language: "en", body: "Hi {{1}}, your booking {{2}} is confirmed.", variables: ["name", "bookingNumber"], isActive: true },
    { agencyId: agency.id, name: "Payment Reminder", templateKey: "payment_reminder", language: "en", body: "Hi {{1}}, please pay the pending amount for {{2}}.", variables: ["name", "bookingNumber"], isActive: true }
  ]);

  await db.insert(whatsappLogs).values([
    { agencyId: agency.id, toNumber: cust1.whatsapp!, message: "Booking confirmation sent for BK-2026-0001", status: "SENT", providerMessageId: "wa-msg-1001", sentAt: addHours(-5), deliveredAt: addHours(-5), readAt: addHours(-4) },
    { agencyId: agency.id, toNumber: cust2.whatsapp!, message: "Payment reminder sent for BK-2026-0002", status: "DELIVERED", providerMessageId: "wa-msg-1002", sentAt: addHours(-3), deliveredAt: addHours(-3) }
  ]);

  await db.insert(gmailConnections).values({
    agencyId: agency.id,
    senderName: "Demo Travels",
    senderEmail: "hello@demoagency.com",
    appPassword: "demo-app-password",
    smtpHost: "smtp.gmail.com",
    smtpPort: 587,
    status: "CONNECTED",
    connectedAt: addDays(-15)
  }).onDuplicateKeyUpdate({ set: { status: "CONNECTED", connectedAt: addDays(-15), disconnectedAt: null, updatedAt: new Date() } });

  await db.insert(gmailTemplates).values([
    { agencyId: agency.id, name: "Quotation Template", subject: "Quotation for {{name}}", body: "Hello, here is your quotation.", isActive: true },
    { agencyId: agency.id, name: "Payment Receipt", subject: "Payment receipt for {{bookingNumber}}", body: "Thanks for your payment.", isActive: true }
  ]);

  await db.insert(gmailLogs).values([
    { agencyId: agency.id, toEmail: cust1.email!, subject: "Quotation for Goa package", body: "Quoted Goa package details.", status: "SENT", providerMessageId: "gm-msg-1001", sentAt: addHours(-8) },
    { agencyId: agency.id, toEmail: cust2.email!, subject: "Payment receipt for Kerala booking", body: "Receipt sent.", status: "FAILED", errorMessage: "SMTP throttle", sentAt: addHours(-7) }
  ]);

  await db.insert(blogs).values([
    { agencyId: agency.id, title: "Top 5 Goa Beaches", slug: "top-5-goa-beaches", category: "Destinations", bannerImageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop", metaTitle: "Top 5 Goa Beaches", metaDescription: "Travel blog for Goa beach highlights.", description: "A demo travel blog used to show blog listing and detail pages.", createdById: adminUser.id },
    { agencyId: agency.id, title: "Kerala Trip Planning Guide", slug: "kerala-trip-planning-guide", category: "Guides", bannerImageUrl: "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?q=80&w=1200&auto=format&fit=crop", metaTitle: "Kerala Trip Planning Guide", metaDescription: "Planning guide for Kerala travel.", description: "A demo blog entry for the public site and agency blog manager.", createdById: adminUser.id }
  ]);

  await db.insert(fileAssets).values([
    { agencyId: agency.id, uploadedById: adminUser.id, type: "PUBLIC_SITE_IMAGE", fileName: "Goa Gallery 1", fileUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop", storageKey: "gallery/goa-1.jpg", bucket: "travel-crm", visibility: "PUBLIC", mimeType: "image/jpeg", size: 0, checksum: null, width: 1200, height: 800, relatedEntityType: "Gallery", relatedEntityId: null, metadata: { source: "gallery" } },
    { agencyId: agency.id, uploadedById: adminUser.id, type: "PUBLIC_SITE_IMAGE", fileName: "Kerala Gallery 1", fileUrl: "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?q=80&w=1200&auto=format&fit=crop", storageKey: "gallery/kerala-1.jpg", bucket: "travel-crm", visibility: "PUBLIC", mimeType: "image/jpeg", size: 0, checksum: null, width: 1200, height: 800, relatedEntityType: "Gallery", relatedEntityId: null, metadata: { source: "gallery" } }
  ]);

  await db.insert(notifications).values([
    { agencyId: agency.id, userId: salesUser.id, title: "Lead follow-up due", message: "Rahul Jain follow-up is scheduled today.", type: "WARNING", metadata: { leadId: leadOne.id } },
    { agencyId: agency.id, userId: opsUser.id, title: "Booking assigned", message: "BK-2026-0002 was assigned to driver Salman Ali.", type: "INFO", metadata: { bookingId: bookingTwo.id } },
    { agencyId: agency.id, userId: driverOneUser.id, title: "Assignment accepted", message: "You accepted booking BK-2026-0001.", type: "SUCCESS", metadata: { bookingId: bookingOne.id } },
    { agencyId: agency.id, userId: driverTwoUser.id, title: "Assignment rejected", message: "You rejected booking BK-2026-0002.", type: "ERROR", metadata: { bookingId: bookingTwo.id } },
    { agencyId: agency.id, userId: accountantUser.id, title: "Expense approved", message: "Driver expense for BK-2026-0002 was approved.", type: "SUCCESS", metadata: { expenseId: bookingTwo.id } },
    { agencyId: agency.id, userId: adminUser.id, title: "FASTag low balance", message: "FASTag FASTAG-DL01AB1234 balance is low.", type: "WARNING", metadata: { fastagAccountId: fastagOne.id } },
    { agencyId: agency.id, userId: adminUser.id, title: "New customization request", message: "A customization request was created for Goa.", type: "INFO", metadata: { customizationId: bookingOne.id, bookingId: bookingOne.id } }
  ]);

  await db.insert(activityLogs).values([
    { agencyId: agency.id, userId: adminUser.id, module: "BOOKINGS", action: "BOOKING_CREATED", title: "Booking created", description: "BK-2026-0001 was created.", entityType: "Booking", entityId: bookingOne.id, metadata: { bookingNumber: bookingOne.bookingNumber } },
    { agencyId: agency.id, userId: adminUser.id, module: "ASSIGNMENTS", action: "DRIVER_ASSIGNED", title: "Driver assigned", description: "Driver accepted booking assignment.", entityType: "BookingAssignment", entityId: bookingOne.id, metadata: { driverId: driverOne.id } },
    { agencyId: agency.id, userId: accountantUser.id, module: "PAYMENTS", action: "PAYMENT_RECEIVED", title: "Payment received", description: "Advance received for Goa booking.", entityType: "Payment", entityId: bookingOne.id, metadata: { amount: 10000 } }
  ]);

  await db.insert(auditLogs).values([
    { agencyId: agency.id, userId: adminUser.id, action: "BOOKING_CREATED", entityType: "Booking", entityId: bookingOne.id, severity: "LOW", module: "BOOKINGS", description: "Demo booking created", newValues: { bookingNumber: bookingOne.bookingNumber } },
    { agencyId: agency.id, userId: adminUser.id, action: "PACKAGE_PUBLISHED", entityType: "Package", entityId: goaPackage.id, severity: "LOW", module: "PACKAGES", description: "Goa package published", newValues: { slug: goaPackage.slug } },
    { agencyId: agency.id, userId: adminUser.id, action: "FASTAG_ACCOUNT_CREATED", entityType: "FASTagAccount", entityId: fastagOne.id, severity: "LOW", module: "FASTAG", description: "FASTag account created", newValues: { fastagId: fastagOne.fastagId } }
  ]);

  await db.insert(jobLogs).values([
    { agencyId: agency.id, queueName: "pdf", jobName: "GENERATE_FINAL_ITINERARY_PDF", jobId: `pdf-${bookingOne.id}`, status: "COMPLETED", attempts: 1, maxAttempts: 3, payload: { agencyId: agency.id, bookingId: bookingOne.id }, result: { pdfUrl: `/generated/itineraries/${bookingOne.id}.pdf` }, startedAt: addHours(-4), completedAt: addHours(-4), createdAt: addHours(-4), updatedAt: addHours(-4) },
    { agencyId: agency.id, queueName: "whatsapp", jobName: "SEND_WHATSAPP_TEXT", jobId: `wa-${leadOne.id}`, status: "COMPLETED", attempts: 1, maxAttempts: 3, payload: { agencyId: agency.id, leadId: leadOne.id }, result: { messageId: "wa-msg-1001" }, startedAt: addHours(-6), completedAt: addHours(-6), createdAt: addHours(-6), updatedAt: addHours(-6) }
  ]);

  await db.insert(scheduledJobs).values([
    { agencyId: agency.id, name: "Daily FASTag Sync", queueName: "fastag", cronExpression: "0 8 * * *", isEnabled: true, lastRunAt: addDays(-1), nextRunAt: addDays(0), metadata: { purpose: "Sync FASTag balances" } },
    { agencyId: agency.id, name: "Daily Notification Digest", queueName: "notifications", cronExpression: "0 9 * * *", isEnabled: true, lastRunAt: addDays(-1), nextRunAt: addDays(0), metadata: { purpose: "Send digest notifications" } }
  ]);

  console.log("Seed completed.");
  console.log("Super Admin: superadmin@travelcrm.com / Admin@123");
  console.log("Agency Admin: admin@demoagency.com / Admin@123");
  console.log("Staff: sales@demoagency.com, ops@demoagency.com, accounts@demoagency.com / Admin@123");
  console.log("Drivers: driver1@demoagency.com, driver2@demoagency.com / Admin@123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
