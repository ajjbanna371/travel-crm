import { randomUUID } from "crypto";
import { relations, sql } from "drizzle-orm";
import {
  boolean,
  decimal,
  index,
  int,
  json,
  longtext,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
  type AnyMySqlColumn
} from "drizzle-orm/mysql-core";

const enumColumn = <const T extends readonly [string, ...string[]]>(values: T) => Object.assign((name: string) => mysqlEnum(name, values), { enumValues: values });
const id = () => varchar("id", { length: 36 }).$defaultFn(() => randomUUID()).primaryKey();
const refId = (name: string) => varchar(name, { length: 36 });
const agencyId = () =>
  refId("agency_id")
    .notNull()
    .references(() => agencies.id, { onDelete: "cascade" });
const createdAt = () => timestamp("created_at").defaultNow().notNull();
const updatedAt = () => timestamp("updated_at").defaultNow().onUpdateNow().notNull();
const deletedAt = () => timestamp("deleted_at");
const money = (name: string) => decimal(name, { precision: 12, scale: 2 });

export const userRoleEnum = enumColumn(["SUPER_ADMIN", "AGENCY_ADMIN", "STAFF", "DRIVER", "CUSTOMER"]);
export const agencyStatusEnum = enumColumn(["PENDING", "ACTIVE", "INACTIVE", "SUSPENDED", "EXPIRED", "REJECTED"]);
export const subscriptionStatusEnum = enumColumn(["TRIAL", "ACTIVE", "PAST_DUE", "EXPIRED", "CANCELLED"]);
export const moduleKeyEnum = enumColumn([
  "CRM",
  "LEADS",
  "STAFF",
  "DRIVERS",
  "VEHICLES",
  "PACKAGES",
  "ITINERARY",
  "BOOKINGS",
  "ASSIGNMENTS",
  "PAYMENTS",
  "EXPENSES",
  "REPORTS",
  "WHATSAPP",
  "GMAIL",
  "FASTAG",
  "GPS",
  "LANDING_PAGE",
  "BLOG",
  "GALLERY",
  "NOTIFICATIONS"
]);
export const customerTypeEnum = enumColumn(["INDIVIDUAL", "FAMILY", "CORPORATE", "GROUP"]);
export const customerPartnerTypeEnum = enumColumn(["TRAVEL_PARTNER", "AGENCY_OWNER", "BROKER", "MILEAGE_PARTNER", "CORPORATE_CONTACT", "OTHER"]);
export const customerCommunicationEnum = enumColumn(["WHATSAPP", "EMAIL", "BOTH", "PHONE", "OTHER"]);
export const customerStatusEnum = enumColumn(["NEW", "INTERESTED", "FOLLOW_UP", "CONVERTED", "LOST", "INACTIVE"]);
export const leadSourceEnum = enumColumn(["WEBSITE", "CUSTOMER", "GOOGLE_ADS", "REFERRAL", "WHATSAPP", "INSTAGRAM", "FACEBOOK", "WALK_IN", "PHONE_CALL", "OTHER"]);
export const leadStatusEnum = enumColumn(["PENDING", "QUOTATION_SENT", "SUCCESS", "NEW", "CONTACTED", "FOLLOW_UP", "QUOTATION_CREATED", "WON", "CONVERTED", "LOST"]);
export const driverStatusEnum = enumColumn(["AVAILABLE", "ON_TRIP", "ON_LEAVE", "INACTIVE"]);
export const vehicleTypeEnum = enumColumn(["SEDAN", "SUV", "TEMPO_TRAVELLER", "BUS", "LUXURY_CAR", "BIKE", "OTHER"]);
export const fuelTypeEnum = enumColumn(["PETROL", "DIESEL", "CNG", "ELECTRIC", "HYBRID", "OTHER"]);
export const vehicleStatusEnum = enumColumn(["AVAILABLE", "ASSIGNED", "MAINTENANCE", "INACTIVE"]);
export const packageCategoryEnum = enumColumn(["HONEYMOON", "FAMILY", "ADVENTURE", "RELIGIOUS", "CORPORATE", "WEEKEND", "CUSTOM"]);
export const packageStatusEnum = enumColumn(["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"]);
export const bookingStatusEnum = enumColumn([
  "INQUIRY_RECEIVED",
  "UNDER_DISCUSSION",
  "QUOTATION_SENT",
  "CONFIRMED",
  "ADVANCE_PAID",
  "FULLY_PAID",
  "ASSIGNED",
  "ONGOING",
  "COMPLETED",
  "CANCELLED"
]);
export const paymentStatusEnum = enumColumn(["PENDING", "PARTIAL", "PAID", "REFUNDED", "FAILED"]);
export const paymentModeEnum = enumColumn(["CASH", "UPI", "CARD", "BANK_TRANSFER", "CHEQUE", "ONLINE", "OTHER"]);
export const proformaInvoiceStatusEnum = enumColumn(["DRAFT", "SENT"]);
export const quotationStatusEnum = enumColumn(["DRAFT", "SENT", "REVISED", "ACCEPTED", "REJECTED", "EXPIRED"]);
export const expenseTypeEnum = enumColumn(["TOLL", "FOOD", "PETROL_DIESEL", "PARKING", "REPAIR", "PERMIT", "DRIVER_ALLOWANCE", "OTHER"]);
export const expenseStatusEnum = enumColumn(["PENDING", "APPROVED", "REJECTED"]);
export const tripStatusEnum = enumColumn(["NOT_STARTED", "ON_THE_WAY", "PICKED_UP_CUSTOMER", "REACHED_DESTINATION", "DAY_COMPLETED", "TRIP_COMPLETED"]);
export const assignmentStatusEnum = enumColumn(["ASSIGNED", "ACCEPTED", "REJECTED", "CHANGED", "CANCELLED", "COMPLETED"]);
export const customizationStatusEnum = enumColumn(["PENDING", "APPROVED", "REJECTED", "MODIFIED"]);
export const notificationTypeEnum = enumColumn(["INFO", "SUCCESS", "WARNING", "ERROR"]);
export const fileAssetTypeEnum = enumColumn([
  "PACKAGE_IMAGE",
  "PACKAGE_BANNER",
  "CUSTOMER_DOCUMENT",
  "DRIVER_DOCUMENT",
  "VEHICLE_DOCUMENT",
  "EXPENSE_PROOF",
  "ITINERARY_PDF",
  "AGENCY_LOGO",
  "OTHER"
]);
export const whatsappMessageStatusEnum = enumColumn(["QUEUED", "SENT", "DELIVERED", "READ", "FAILED"]);
export const whatsappConnectionStatusEnum = enumColumn(["DISCONNECTED", "CONNECTED"]);
export const gmailMessageStatusEnum = enumColumn(["QUEUED", "SENT", "FAILED"]);
export const gmailConnectionStatusEnum = enumColumn(["DISCONNECTED", "CONNECTED"]);
export const jobStatusEnum = enumColumn(["QUEUED", "STARTED", "COMPLETED", "FAILED", "RETRIED"]);
export const fileVisibilityEnum = enumColumn(["PUBLIC", "PRIVATE"]);
export const auditSeverityEnum = enumColumn(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
export const fileAssetTypeEnumExtended = enumColumn([
  "PACKAGE_IMAGE",
  "PACKAGE_BANNER",
  "CUSTOMER_DOCUMENT",
  "DRIVER_DOCUMENT",
  "VEHICLE_DOCUMENT",
  "EXPENSE_PROOF",
  "ITINERARY_PDF",
  "AGENCY_LOGO",
  "STAFF_AVATAR",
  "DRIVER_AVATAR",
  "PUBLIC_SITE_IMAGE",
  "WHATSAPP_DOCUMENT",
  "REPORT_EXPORT",
  "OTHER"
]);

export const moduleKeys = moduleKeyEnum.enumValues;
export type ModuleKey = (typeof moduleKeys)[number];

export const agencies = mysqlTable(
  "agencies",
  {
    id: id(),
    name: varchar("name", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull(),
    ownerName: varchar("owner_name", { length: 255 }).notNull(),
    ownerEmail: varchar("owner_email", { length: 255 }).notNull(),
    ownerPhone: varchar("owner_phone", { length: 255 }).notNull(),
    businessEmail: varchar("business_email", { length: 255 }),
    businessPhone: varchar("business_phone", { length: 255 }),
    websiteUrl: varchar("website_url", { length: 255 }),
    whatsappNumber: varchar("whatsapp_number", { length: 255 }),
    gstNumber: varchar("gst_number", { length: 255 }),
    panNumber: varchar("pan_number", { length: 255 }),
    bankName: varchar("bank_name", { length: 255 }),
    bankAccountNumber: varchar("bank_account_number", { length: 255 }),
    bankIfscCode: varchar("bank_ifsc_code", { length: 255 }),
    bankBranchLocation: varchar("bank_branch_location", { length: 255 }),
    address: varchar("address", { length: 255 }),
    city: varchar("city", { length: 255 }),
    state: varchar("state", { length: 255 }),
    country: varchar("country", { length: 255 }).default("India").notNull(),
    logoUrl: varchar("logo_url", { length: 255 }),
    status: agencyStatusEnum("status").default("PENDING").notNull(),
    rejectionReason: varchar("rejection_reason", { length: 255 }),
    trialEndsAt: timestamp("trial_ends_at"),
    planExpiresAt: timestamp("plan_expires_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    slugUnique: uniqueIndex("agencies_slug_unique").on(table.slug),
    statusIdx: index("agencies_status_idx").on(table.status),
    createdAtIdx: index("agencies_created_at_idx").on(table.createdAt)
  })
);

export const agencyBankAccounts = mysqlTable(
  "agency_bank_accounts",
  {
    id: id(),
    agencyId: agencyId(),
    bankName: varchar("bank_name", { length: 255 }).notNull(),
    accountNumber: varchar("account_number", { length: 255 }).notNull(),
    ifscCode: varchar("ifsc_code", { length: 255 }).notNull(),
    branchLocation: varchar("branch_location", { length: 255 }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencyIdx: index("agency_bank_accounts_agency_idx").on(table.agencyId),
    createdAtIdx: index("agency_bank_accounts_created_at_idx").on(table.createdAt)
  })
);

export const subscriptionPlans = mysqlTable(
  "subscription_plans",
  {
    id: id(),
    name: varchar("name", { length: 255 }).notNull(),
    description: varchar("description", { length: 255 }),
    priceMonthly: money("price_monthly").notNull(),
    priceYearly: money("price_yearly").notNull(),
    maxUsers: int("max_users").notNull(),
    maxDrivers: int("max_drivers").notNull(),
    maxVehicles: int("max_vehicles").notNull(),
    maxPackages: int("max_packages").notNull(),
    storageLimitMb: int("storage_limit_mb"),
    modules: json("modules").$type<ModuleKey[]>().notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    nameUnique: uniqueIndex("subscription_plans_name_unique").on(table.name),
    activeIdx: index("subscription_plans_active_idx").on(table.isActive)
  })
);

export const agencySubscriptions = mysqlTable(
  "agency_subscriptions",
  {
    id: id(),
    agencyId: agencyId(),
    planId: refId("plan_id")
      .notNull()
      .references(() => subscriptionPlans.id, { onDelete: "restrict" }),
    status: subscriptionStatusEnum("status").default("TRIAL").notNull(),
    startedAt: timestamp("started_at").defaultNow().notNull(),
    trialEndsAt: timestamp("trial_ends_at"),
    expiresAt: timestamp("expires_at"),
    cancelledAt: timestamp("cancelled_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("agency_subscriptions_agency_idx").on(table.agencyId),
    planIdx: index("agency_subscriptions_plan_idx").on(table.planId),
    statusIdx: index("agency_subscriptions_status_idx").on(table.status)
  })
);

export const agencyModules = mysqlTable(
  "agency_modules",
  {
    id: id(),
    agencyId: agencyId(),
    moduleKey: moduleKeyEnum("module_key").notNull(),
    isEnabled: boolean("is_enabled").default(true).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyModuleUnique: uniqueIndex("agency_modules_agency_module_unique").on(table.agencyId, table.moduleKey),
    agencyIdx: index("agency_modules_agency_idx").on(table.agencyId)
  })
);

export const roles = mysqlTable(
  "roles",
  {
    id: id(),
    agencyId: refId("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    description: varchar("description", { length: 255 }),
    isSystem: boolean("is_system").default(false).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyNameUnique: uniqueIndex("roles_agency_name_unique").on(table.agencyId, table.name),
    agencyIdx: index("roles_agency_idx").on(table.agencyId)
  })
);

export const users = mysqlTable(
  "users",
  {
    id: id(),
    agencyId: refId("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
    roleId: refId("role_id").references(() => roles.id, { onDelete: "set null" }),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    mobile: varchar("mobile", { length: 255 }),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    avatarUrl: varchar("avatar_url", { length: 255 }),
    userRole: userRoleEnum("user_role").default("STAFF").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    lastLoginAt: timestamp("last_login_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    emailUnique: uniqueIndex("users_email_unique").on(table.email),
    agencyIdx: index("users_agency_idx").on(table.agencyId),
    roleIdx: index("users_role_idx").on(table.roleId),
    userRoleIdx: index("users_user_role_idx").on(table.userRole),
    activeIdx: index("users_active_idx").on(table.isActive)
  })
);

export const passwordResetOtps = mysqlTable(
  "password_reset_otps",
  {
    id: id(),
    userId: refId("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    agencyId: refId("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 255 }).notNull(),
    otpHash: varchar("otp_hash", { length: 255 }).notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    usedAt: timestamp("used_at"),
    createdAt: createdAt()
  },
  (table) => ({
    userIdx: index("password_reset_otps_user_idx").on(table.userId),
    agencyIdx: index("password_reset_otps_agency_idx").on(table.agencyId),
    emailIdx: index("password_reset_otps_email_idx").on(table.email),
    expiresAtIdx: index("password_reset_otps_expires_at_idx").on(table.expiresAt)
  })
);

export const permissions = mysqlTable(
  "permissions",
  {
    id: id(),
    key: varchar("key", { length: 255 }).notNull(),
    label: varchar("label", { length: 255 }).notNull(),
    module: moduleKeyEnum("module").notNull(),
    description: varchar("description", { length: 255 }),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    keyUnique: uniqueIndex("permissions_key_unique").on(table.key),
    moduleIdx: index("permissions_module_idx").on(table.module)
  })
);

export const rolePermissions = mysqlTable(
  "role_permissions",
  {
    id: id(),
    roleId: refId("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: refId("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
    createdAt: createdAt()
  },
  (table) => ({
    rolePermissionUnique: uniqueIndex("role_permissions_unique").on(table.roleId, table.permissionId),
    roleIdx: index("role_permissions_role_idx").on(table.roleId),
    permissionIdx: index("role_permissions_permission_idx").on(table.permissionId)
  })
);

export const userPermissions = mysqlTable(
  "user_permissions",
  {
    id: id(),
    userId: refId("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    permissionId: refId("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
    createdAt: createdAt()
  },
  (table) => ({
    userPermissionUnique: uniqueIndex("user_permissions_unique").on(table.userId, table.permissionId),
    userIdx: index("user_permissions_user_idx").on(table.userId),
    permissionIdx: index("user_permissions_permission_idx").on(table.permissionId)
  })
);

export const customers = mysqlTable(
  "customers",
  {
    id: id(),
    agencyId: agencyId(),
    name: varchar("name", { length: 255 }).notNull(),
    mobile: varchar("mobile", { length: 255 }).notNull(),
    whatsapp: varchar("whatsapp", { length: 255 }),
    email: varchar("email", { length: 255 }),
    address: varchar("address", { length: 255 }),
    city: varchar("city", { length: 255 }),
    state: varchar("state", { length: 255 }),
    country: varchar("country", { length: 255 }),
    idProofUrl: varchar("id_proof_url", { length: 255 }),
    businessName: varchar("business_name", { length: 255 }),
    partnerType: customerPartnerTypeEnum("partner_type").default("OTHER").notNull(),
    preferredCommunication: customerCommunicationEnum("preferred_communication").default("WHATSAPP").notNull(),
    preferredVehicleType: varchar("preferred_vehicle_type", { length: 255 }),
    customerType: customerTypeEnum("customer_type").default("INDIVIDUAL").notNull(),
    leadSource: leadSourceEnum("lead_source").default("OTHER").notNull(),
    status: customerStatusEnum("status").default("NEW").notNull(),
    notes: longtext("notes"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencyIdx: index("customers_agency_idx").on(table.agencyId),
    mobileIdx: index("customers_mobile_idx").on(table.mobile),
    emailIdx: index("customers_email_idx").on(table.email),
    statusIdx: index("customers_status_idx").on(table.status)
  })
);

export const customerDocuments = mysqlTable(
  "customer_documents",
  {
    id: id(),
    agencyId: agencyId(),
    customerId: refId("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    fileUrl: varchar("file_url", { length: 255 }).notNull(),
    fileType: varchar("file_type", { length: 255 }),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("customer_documents_agency_idx").on(table.agencyId),
    customerIdx: index("customer_documents_customer_idx").on(table.customerId)
  })
);

export const staffProfiles = mysqlTable(
  "staff_profiles",
  {
    id: id(),
    agencyId: agencyId(),
    userId: refId("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    department: varchar("department", { length: 255 }),
    assignedBranch: varchar("assigned_branch", { length: 255 }),
    status: varchar("status", { length: 255 }).default("active").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    userUnique: uniqueIndex("staff_profiles_user_unique").on(table.userId),
    agencyIdx: index("staff_profiles_agency_idx").on(table.agencyId),
    statusIdx: index("staff_profiles_status_idx").on(table.status)
  })
);

export const drivers = mysqlTable(
  "drivers",
  {
    id: id(),
    agencyId: agencyId(),
    userId: refId("user_id").references(() => users.id, { onDelete: "set null" }),
    name: varchar("name", { length: 255 }).notNull(),
    mobile: varchar("mobile", { length: 255 }).notNull(),
    whatsapp: varchar("whatsapp", { length: 255 }),
    email: varchar("email", { length: 255 }),
    address: varchar("address", { length: 255 }),
    licenseNumber: varchar("license_number", { length: 255 }).notNull(),
    licenseExpiryDate: timestamp("license_expiry_date"),
    idProofUrl: varchar("id_proof_url", { length: 255 }),
    salaryCommissionType: varchar("salary_commission_type", { length: 255 }),
    emergencyContact: varchar("emergency_contact", { length: 255 }),
    assignedVehicleId: refId("assigned_vehicle_id"),
    status: driverStatusEnum("status").default("AVAILABLE").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    userUnique: uniqueIndex("drivers_user_unique").on(table.userId),
    agencyIdx: index("drivers_agency_idx").on(table.agencyId),
    mobileIdx: index("drivers_mobile_idx").on(table.mobile),
    statusIdx: index("drivers_status_idx").on(table.status)
  })
);

export const vehicleCategories = mysqlTable(
  "vehicle_categories",
  {
    id: id(),
    agencyId: agencyId(),
    name: varchar("name", { length: 255 }).notNull(),
    vehicleType: vehicleTypeEnum("vehicle_type").notNull(),
    seatingCapacity: int("seating_capacity").notNull(),
    baseRate: money("base_rate").notNull(),
    perKmRate: money("per_km_rate").notNull(),
    perDayRate: money("per_day_rate").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("vehicle_categories_agency_idx").on(table.agencyId),
    typeIdx: index("vehicle_categories_type_idx").on(table.vehicleType),
    activeIdx: index("vehicle_categories_active_idx").on(table.isActive)
  })
);

export const vehicles = mysqlTable(
  "vehicles",
  {
    id: id(),
    agencyId: agencyId(),
    vehicleCategoryId: refId("vehicle_category_id").references(() => vehicleCategories.id, { onDelete: "set null" }),
    name: varchar("name", { length: 255 }).notNull(),
    number: varchar("number", { length: 255 }).notNull(),
    vehicleType: vehicleTypeEnum("vehicle_type").notNull(),
    seatingCapacity: int("seating_capacity").notNull(),
    fuelType: fuelTypeEnum("fuel_type").default("DIESEL").notNull(),
    insuranceExpiry: timestamp("insurance_expiry"),
    pollutionExpiry: timestamp("pollution_expiry"),
    fitnessExpiry: timestamp("fitness_expiry"),
    permitExpiry: timestamp("permit_expiry"),
    fastagId: varchar("fastag_id", { length: 255 }),
    gpsDeviceId: varchar("gps_device_id", { length: 255 }),
    currentDriverId: refId("current_driver_id").references(() => drivers.id, { onDelete: "set null" }),
    status: vehicleStatusEnum("status").default("AVAILABLE").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencyNumberUnique: uniqueIndex("vehicles_agency_number_unique").on(table.agencyId, table.number),
    agencyIdx: index("vehicles_agency_idx").on(table.agencyId),
    numberIdx: index("vehicles_number_idx").on(table.number),
    statusIdx: index("vehicles_status_idx").on(table.status),
    typeIdx: index("vehicles_type_idx").on(table.vehicleType)
  })
);

export const driverDocuments = documentTable("driver_documents", () => drivers.id, "driver_id");
export const vehicleDocuments = documentTable("vehicle_documents", () => vehicles.id, "vehicle_id");

export const vehicleMaintenances = mysqlTable(
  "vehicle_maintenances",
  {
    id: id(),
    agencyId: agencyId(),
    vehicleId: refId("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    description: varchar("description", { length: 255 }),
    amount: money("amount").notNull(),
    serviceDate: timestamp("service_date").notNull(),
    nextServiceDate: timestamp("next_service_date"),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("vehicle_maintenances_agency_idx").on(table.agencyId),
    vehicleIdx: index("vehicle_maintenances_vehicle_idx").on(table.vehicleId),
    serviceDateIdx: index("vehicle_maintenances_service_date_idx").on(table.serviceDate)
  })
);

export const packages = mysqlTable(
  "packages",
  {
    id: id(),
    agencyId: agencyId(),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull(),
    destination: varchar("destination", { length: 255 }).notNull(),
    startLocation: varchar("start_location", { length: 255 }),
    endLocation: varchar("end_location", { length: 255 }),
    category: packageCategoryEnum("category").default("CUSTOM").notNull(),
    duration: varchar("duration", { length: 255 }).notNull(),
    days: int("days").notNull(),
    nights: int("nights").notNull(),
    startingPrice: money("starting_price").notNull(),
    finalPrice: money("final_price"),
    discount: money("discount"),
    bannerImageUrl: varchar("banner_image_url", { length: 255 }),
    shortDescription: text("short_description"),
    fullDescription: text("full_description"),
    inclusions: json("inclusions").$type<string[]>(),
    exclusions: json("exclusions").$type<string[]>(),
    termsAndConditions: text("terms_and_conditions"),
    cancellationPolicy: text("cancellation_policy"),
    availableDates: json("available_dates").$type<string[]>(),
    status: packageStatusEnum("status").default("DRAFT").notNull(),
    isFeatured: boolean("is_featured").default(false).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencySlugUnique: uniqueIndex("packages_agency_slug_unique").on(table.agencyId, table.slug),
    agencyIdx: index("packages_agency_idx").on(table.agencyId),
    slugIdx: index("packages_slug_idx").on(table.slug),
    statusIdx: index("packages_status_idx").on(table.status),
    categoryIdx: index("packages_category_idx").on(table.category)
  })
);

export const packageImages = mysqlTable(
  "package_images",
  {
    id: id(),
    agencyId: agencyId(),
    packageId: refId("package_id")
      .notNull()
      .references(() => packages.id, { onDelete: "cascade" }),
    imageUrl: varchar("image_url", { length: 255 }).notNull(),
    altText: varchar("alt_text", { length: 255 }),
    sortOrder: int("sort_order").default(0).notNull(),
    createdAt: createdAt()
  },
  (table) => ({
    agencyIdx: index("package_images_agency_idx").on(table.agencyId),
    packageIdx: index("package_images_package_idx").on(table.packageId)
  })
);

export const packageDays = mysqlTable(
  "package_days",
  {
    id: id(),
    agencyId: agencyId(),
    packageId: refId("package_id")
      .notNull()
      .references(() => packages.id, { onDelete: "cascade" }),
    dayNumber: int("day_number").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    city: varchar("city", { length: 255 }),
    location: varchar("location", { length: 255 }),
    route: varchar("route", { length: 500 }),
    startTime: varchar("start_time", { length: 255 }),
    endTime: varchar("end_time", { length: 255 }),
    description: text("description"),
    images: json("images").$type<string[]>(),
    videos: json("videos").$type<string[]>(),
    sortOrder: int("sort_order").default(0).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    packageDayUnique: uniqueIndex("package_days_package_day_unique").on(table.packageId, table.dayNumber),
    agencyIdx: index("package_days_agency_idx").on(table.agencyId),
    packageIdx: index("package_days_package_idx").on(table.packageId)
  })
);

export const packageDayActivities = mysqlTable(
  "package_day_activities",
  {
    id: id(),
    agencyId: agencyId(),
    packageDayId: refId("package_day_id")
      .notNull()
      .references(() => packageDays.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    type: varchar("type", { length: 255 }),
    startTime: varchar("start_time", { length: 255 }),
    endTime: varchar("end_time", { length: 255 }),
    location: varchar("location", { length: 255 }),
    price: money("price"),
    description: text("description"),
    isIncluded: boolean("is_included").default(true).notNull(),
    imageUrl: varchar("image_url", { length: 255 }),
    sortOrder: int("sort_order").default(0).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("package_day_activities_agency_idx").on(table.agencyId),
    packageDayIdx: index("package_day_activities_day_idx").on(table.packageDayId)
  })
);

export const packageStays = onePerPackageDayTable("package_stays", {
  hotelName: varchar("hotel_name", { length: 255 }).notNull(),
  hotelCategory: varchar("hotel_category", { length: 255 }),
  roomType: varchar("room_type", { length: 255 }),
  checkInTime: varchar("check_in_time", { length: 255 }),
  checkOutTime: varchar("check_out_time", { length: 255 }),
  isIncluded: boolean("is_included").default(true).notNull(),
  images: json("images").$type<string[]>()
});

export const packageFoods = onePerPackageDayTable("package_foods", {
  breakfastIncluded: boolean("breakfast_included").default(false).notNull(),
  lunchIncluded: boolean("lunch_included").default(false).notNull(),
  dinnerIncluded: boolean("dinner_included").default(false).notNull(),
  snacksIncluded: boolean("snacks_included").default(false).notNull(),
  customFoodNotes: varchar("custom_food_notes", { length: 255 })
});

export const packageTransports = onePerPackageDayTable("package_transports", {
  pickupLocation: varchar("pickup_location", { length: 255 }),
  dropLocation: varchar("drop_location", { length: 255 }),
  vehicleCategoryId: refId("vehicle_category_id").references(() => vehicleCategories.id, { onDelete: "set null" }),
  distance: decimal("distance", { precision: 10, scale: 2 }),
  approxTravelTime: varchar("approx_travel_time", { length: 255 })
});

export const packageNotes = onePerPackageDayTable("package_notes", {
  specialInstructions: varchar("special_instructions", { length: 255 }),
  customerNotes: varchar("customer_notes", { length: 255 }),
  internalAdminNotes: varchar("internal_admin_notes", { length: 255 })
});

export const blogs = mysqlTable(
  "blogs",
  {
    id: id(),
    agencyId: agencyId(),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull(),
    category: varchar("category", { length: 255 }),
    bannerImageUrl: varchar("banner_image_url", { length: 255 }),
    metaTitle: varchar("meta_title", { length: 255 }),
    metaDescription: varchar("meta_description", { length: 500 }),
    description: text("description"),
    createdById: refId("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencySlugUnique: uniqueIndex("blogs_agency_slug_unique").on(table.agencyId, table.slug),
    agencyIdx: index("blogs_agency_idx").on(table.agencyId),
    slugIdx: index("blogs_slug_idx").on(table.slug)
  })
);

export const itineraryTemplates = mysqlTable(
  "itinerary_templates",
  {
    id: id(),
    agencyId: agencyId(),
    name: varchar("name", { length: 255 }).notNull(),
    description: varchar("description", { length: 255 }),
    sourcePackageId: refId("source_package_id").references(() => packages.id, { onDelete: "set null" }),
    data: json("data").$type<Record<string, unknown>>().notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("itinerary_templates_agency_idx").on(table.agencyId),
    sourcePackageIdx: index("itinerary_templates_source_package_idx").on(table.sourcePackageId)
  })
);

export const customItineraryStatusEnum = enumColumn(["DRAFT", "READY", "SENT", "CONFIRMED", "ARCHIVED"]);

export const customItineraries = mysqlTable(
  "custom_itineraries",
  {
    id: id(),
    agencyId: agencyId(),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull(),
    category: varchar("category", { length: 255 }),
    metaTitle: varchar("meta_title", { length: 255 }),
    metaDescription: varchar("meta_description", { length: 500 }),
    duration: varchar("duration", { length: 255 }),
    destinationCovered: text("destination_covered"),
    status: customItineraryStatusEnum("status").default("DRAFT").notNull(),
    coverImageUrl: longtext("cover_image_url"),
    data: json("data").$type<Record<string, unknown>>().notNull(),
    createdById: refId("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencySlugUnique: uniqueIndex("custom_itineraries_agency_slug_unique").on(table.agencyId, table.slug),
    agencyIdx: index("custom_itineraries_agency_idx").on(table.agencyId),
    statusIdx: index("custom_itineraries_status_idx").on(table.status),
    createdByIdx: index("custom_itineraries_created_by_idx").on(table.createdById)
  })
);

export const bookings = mysqlTable(
  "bookings",
  {
    id: id(),
    agencyId: agencyId(),
    bookingNumber: varchar("booking_number", { length: 255 }).notNull(),
    customerId: refId("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    packageId: refId("package_id").references(() => packages.id, { onDelete: "set null" }),
    travelDate: timestamp("travel_date").notNull(),
    returnDate: timestamp("return_date"),
    passengers: int("passengers").default(1).notNull(),
    adults: int("adults").default(1).notNull(),
    children: int("children").default(0).notNull(),
    pickupLocation: varchar("pickup_location", { length: 255 }),
    dropLocation: varchar("drop_location", { length: 255 }),
    selectedVehicleCategoryId: refId("selected_vehicle_category_id").references(() => vehicleCategories.id, { onDelete: "set null" }),
    assignedVehicleId: refId("assigned_vehicle_id").references(() => vehicles.id, { onDelete: "set null" }),
    assignedDriverId: refId("assigned_driver_id").references(() => drivers.id, { onDelete: "set null" }),
    assignedStaffId: refId("assigned_staff_id").references(() => users.id, { onDelete: "set null" }),
    bookingAmount: money("booking_amount").notNull(),
    advanceAmount: money("advance_amount").default("0").notNull(),
    pendingAmount: money("pending_amount").default("0").notNull(),
    paymentStatus: paymentStatusEnum("payment_status").default("PENDING").notNull(),
    bookingStatus: bookingStatusEnum("booking_status").default("INQUIRY_RECEIVED").notNull(),
    tripStatus: tripStatusEnum("trip_status").default("NOT_STARTED").notNull(),
    finalItineraryId: refId("final_itinerary_id"),
    billingDetails: json("billing_details").$type<Record<string, unknown> | null>(),
    cancellationReason: varchar("cancellation_reason", { length: 255 }),
    notes: varchar("notes", { length: 255 }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencyBookingUnique: uniqueIndex("bookings_agency_booking_unique").on(table.agencyId, table.bookingNumber),
    agencyIdx: index("bookings_agency_idx").on(table.agencyId),
    bookingNumberIdx: index("bookings_booking_number_idx").on(table.bookingNumber),
    travelDateIdx: index("bookings_travel_date_idx").on(table.travelDate),
    bookingStatusIdx: index("bookings_booking_status_idx").on(table.bookingStatus),
    paymentStatusIdx: index("bookings_payment_status_idx").on(table.paymentStatus)
  })
);

export const leads = mysqlTable(
  "leads",
  {
    id: id(),
    agencyId: agencyId(),
    name: varchar("name", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 255 }).notNull(),
    whatsapp: varchar("whatsapp", { length: 255 }),
    email: varchar("email", { length: 255 }),
    destination: varchar("destination", { length: 255 }),
    pickupLocation: varchar("pickup_location", { length: 255 }),
    dropLocation: varchar("drop_location", { length: 255 }),
    travelDate: timestamp("travel_date"),
    tripEndDate: timestamp("trip_end_date"),
    vehicleType: varchar("vehicle_type", { length: 255 }),
    persons: int("persons").default(1).notNull(),
    adults: int("adults").default(1).notNull(),
    children: int("children").default(0).notNull(),
    budget: money("budget"),
    source: leadSourceEnum("source").default("OTHER").notNull(),
    websitePage: varchar("website_page", { length: 255 }),
    websiteFormName: varchar("website_form_name", { length: 120 }),
    requestedBenefits: longtext("requested_benefits"),
    assignedStaffId: refId("assigned_staff_id").references(() => users.id, { onDelete: "set null" }),
    status: leadStatusEnum("status").default("NEW").notNull(),
    followUpDate: timestamp("follow_up_date"),
    notes: longtext("notes"),
    convertedCustomerId: refId("converted_customer_id").references(() => customers.id, { onDelete: "set null" }),
    convertedBookingId: refId("converted_booking_id").references(() => bookings.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencyIdx: index("leads_agency_idx").on(table.agencyId),
    phoneIdx: index("leads_phone_idx").on(table.phone),
    emailIdx: index("leads_email_idx").on(table.email),
    statusIdx: index("leads_status_idx").on(table.status),
    assignedStaffIdx: index("leads_assigned_staff_idx").on(table.assignedStaffId)
  })
);

export const leadNotes = mysqlTable(
  "lead_notes",
  {
    id: id(),
    agencyId: agencyId(),
    leadId: refId("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
    userId: refId("user_id").references(() => users.id, { onDelete: "set null" }),
    note: varchar("note", { length: 255 }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("lead_notes_agency_idx").on(table.agencyId),
    leadIdx: index("lead_notes_lead_idx").on(table.leadId),
    userIdx: index("lead_notes_user_idx").on(table.userId)
  })
);

export const leadActivities = mysqlTable(
  "lead_activities",
  {
    id: id(),
    agencyId: agencyId(),
    leadId: refId("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
    userId: refId("user_id").references(() => users.id, { onDelete: "set null" }),
    action: varchar("action", { length: 255 }).notNull(),
    description: varchar("description", { length: 255 }).notNull(),
    metadata: json("metadata").$type<Record<string, unknown>>(),
    createdAt: createdAt()
  },
  (table) => ({
    agencyIdx: index("lead_activities_agency_idx").on(table.agencyId),
    leadIdx: index("lead_activities_lead_idx").on(table.leadId),
    createdAtIdx: index("lead_activities_created_at_idx").on(table.createdAt)
  })
);

export const leadFollowUps = mysqlTable(
  "lead_follow_ups",
  {
    id: id(),
    agencyId: agencyId(),
    leadId: refId("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
    assignedToId: refId("assigned_to_id").references(() => users.id, { onDelete: "set null" }),
    title: varchar("title", { length: 255 }).notNull(),
    notes: varchar("notes", { length: 255 }),
    followUpAt: timestamp("follow_up_at").notNull(),
    isCompleted: boolean("is_completed").default(false).notNull(),
    completedAt: timestamp("completed_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("lead_follow_ups_agency_idx").on(table.agencyId),
    leadIdx: index("lead_follow_ups_lead_idx").on(table.leadId),
    assignedIdx: index("lead_follow_ups_assigned_idx").on(table.assignedToId),
    followUpAtIdx: index("lead_follow_ups_follow_up_at_idx").on(table.followUpAt)
  })
);

export const bookingCustomizations = mysqlTable(
  "booking_customizations",
  {
    id: id(),
    agencyId: agencyId(),
    bookingId: refId("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    requestType: varchar("request_type", { length: 255 }).notNull(),
    requestDetails: json("request_details").$type<Record<string, unknown>>().notNull(),
    adminResponse: varchar("admin_response", { length: 255 }),
    priceChange: money("price_change"),
    status: customizationStatusEnum("status").default("PENDING").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("booking_customizations_agency_idx").on(table.agencyId),
    bookingIdx: index("booking_customizations_booking_idx").on(table.bookingId),
    statusIdx: index("booking_customizations_status_idx").on(table.status)
  })
);

export const customizationActivities = mysqlTable(
  "customization_activities",
  {
    id: id(),
    agencyId: agencyId(),
    customizationId: refId("customization_id")
      .notNull()
      .references(() => bookingCustomizations.id, { onDelete: "cascade" }),
    userId: refId("user_id").references(() => users.id, { onDelete: "set null" }),
    action: varchar("action", { length: 255 }).notNull(),
    description: varchar("description", { length: 255 }).notNull(),
    metadata: json("metadata").$type<Record<string, unknown>>(),
    createdAt: createdAt()
  },
  (table) => ({
    agencyIdx: index("customization_activities_agency_idx").on(table.agencyId),
    customizationIdx: index("customization_activities_customization_idx").on(table.customizationId),
    createdAtIdx: index("customization_activities_created_at_idx").on(table.createdAt)
  })
);

export const packageAddons = mysqlTable(
  "package_addons",
  {
    id: id(),
    agencyId: agencyId(),
    packageId: refId("package_id").references(() => packages.id, { onDelete: "set null" }),
    title: varchar("title", { length: 255 }).notNull(),
    type: varchar("type", { length: 255 }).notNull(),
    description: varchar("description", { length: 255 }),
    price: money("price").default("0").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencyIdx: index("package_addons_agency_idx").on(table.agencyId),
    packageIdx: index("package_addons_package_idx").on(table.packageId),
    activeIdx: index("package_addons_active_idx").on(table.isActive)
  })
);

export const bookingAssignments = mysqlTable(
  "booking_assignments",
  {
    id: id(),
    agencyId: agencyId(),
    bookingId: refId("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    driverId: refId("driver_id").references(() => drivers.id, { onDelete: "set null" }),
    vehicleId: refId("vehicle_id").references(() => vehicles.id, { onDelete: "set null" }),
    staffId: refId("staff_id").references(() => users.id, { onDelete: "set null" }),
    status: assignmentStatusEnum("status").default("ASSIGNED").notNull(),
    assignedAt: timestamp("assigned_at").defaultNow().notNull(),
    changedAt: timestamp("changed_at"),
    notes: varchar("notes", { length: 255 }),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("booking_assignments_agency_idx").on(table.agencyId),
    bookingIdx: index("booking_assignments_booking_idx").on(table.bookingId),
    driverIdx: index("booking_assignments_driver_idx").on(table.driverId),
    vehicleIdx: index("booking_assignments_vehicle_idx").on(table.vehicleId),
    statusIdx: index("booking_assignments_status_idx").on(table.status)
  })
);

export const payments = mysqlTable(
  "payments",
  {
    id: id(),
    agencyId: agencyId(),
    bookingId: refId("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    amount: money("amount").notNull(),
    mode: paymentModeEnum("mode").notNull(),
    status: paymentStatusEnum("status").default("PENDING").notNull(),
    transactionId: varchar("transaction_id", { length: 255 }),
    paymentDate: timestamp("payment_date").defaultNow().notNull(),
    notes: varchar("notes", { length: 255 }),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("payments_agency_idx").on(table.agencyId),
    bookingIdx: index("payments_booking_idx").on(table.bookingId),
    statusIdx: index("payments_status_idx").on(table.status),
    paymentDateIdx: index("payments_payment_date_idx").on(table.paymentDate)
  })
);

export const proformaInvoices = mysqlTable(
  "proforma_invoices",
  {
    id: id(),
    agencyId: agencyId(),
    customerId: refId("customer_id")
      .references(() => customers.id, { onDelete: "restrict" }),
    leadId: refId("lead_id").references(() => leads.id, { onDelete: "set null" }),
    createdById: refId("created_by_id").references(() => users.id, { onDelete: "set null" }),
    companyName: varchar("company_name", { length: 255 }).notNull(),
    tripId: varchar("trip_id", { length: 120 }).notNull(),
    items: json("items").$type<Array<{ serialNo: number; description: string; amount: number }>>().notNull(),
    details: json("details").$type<Record<string, unknown>>(),
    totalAmount: money("total_amount").notNull(),
    status: proformaInvoiceStatusEnum("status").default("DRAFT").notNull(),
    sentVia: varchar("sent_via", { length: 40 }),
    sentAt: timestamp("sent_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencyIdx: index("proforma_invoices_agency_idx").on(table.agencyId),
    customerIdx: index("proforma_invoices_customer_idx").on(table.customerId),
    leadIdx: index("proforma_invoices_lead_idx").on(table.leadId),
    tripIdx: index("proforma_invoices_trip_idx").on(table.tripId),
    statusIdx: index("proforma_invoices_status_idx").on(table.status),
    createdAtIdx: index("proforma_invoices_created_at_idx").on(table.createdAt)
  })
);

export const quotations = mysqlTable(
  "quotations",
  {
    id: id(),
    agencyId: agencyId(),
    leadId: refId("lead_id").notNull().references(() => leads.id, { onDelete: "restrict" }),
    bookingId: refId("booking_id").references(() => bookings.id, { onDelete: "set null" }),
    createdById: refId("created_by_id").references(() => users.id, { onDelete: "set null" }),
    quotationNumber: varchar("quotation_number", { length: 80 }).notNull(),
    revisionNumber: int("revision_number").default(1).notNull(),
    status: quotationStatusEnum("status").default("DRAFT").notNull(),
    customerSnapshot: json("customer_snapshot").$type<Record<string, unknown>>().notNull(),
    tripSnapshot: json("trip_snapshot").$type<Record<string, unknown>>().notNull(),
    packageSnapshot: json("package_snapshot").$type<Record<string, unknown>>(),
    lineItems: json("line_items").$type<Array<{ type: "PACKAGE" | "HOTEL" | "TRANSPORT" | "ACTIVITY" | "OTHER"; description: string; amount: number }>>().notNull(),
    packageEstimate: money("package_estimate").default("0").notNull(),
    hotelEstimate: money("hotel_estimate").default("0").notNull(),
    transportEstimate: money("transport_estimate").default("0").notNull(),
    activityEstimate: money("activity_estimate").default("0").notNull(),
    subtotal: money("subtotal").default("0").notNull(),
    taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).default("0").notNull(),
    taxAmount: money("tax_amount").default("0").notNull(),
    discount: money("discount").default("0").notNull(),
    markup: money("markup").default("0").notNull(),
    finalPrice: money("final_price").default("0").notNull(),
    sentVia: varchar("sent_via", { length: 40 }),
    sentAt: timestamp("sent_at"),
    expiresAt: timestamp("expires_at"),
    notes: longtext("notes"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt()
  },
  (table) => ({
    agencyIdx: index("quotations_agency_idx").on(table.agencyId),
    leadIdx: index("quotations_lead_idx").on(table.leadId),
    bookingIdx: index("quotations_booking_idx").on(table.bookingId),
    statusIdx: index("quotations_status_idx").on(table.status),
    numberUnique: uniqueIndex("quotations_agency_number_unique").on(table.agencyId, table.quotationNumber),
    createdAtIdx: index("quotations_created_at_idx").on(table.createdAt)
  })
);

export const itineraries = mysqlTable(
  "itineraries",
  {
    id: id(),
    agencyId: agencyId(),
    bookingId: refId("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    customerSnapshot: json("customer_snapshot").$type<Record<string, unknown>>().notNull(),
    packageSnapshot: json("package_snapshot").$type<Record<string, unknown>>(),
    bookingSnapshot: json("booking_snapshot").$type<Record<string, unknown>>().notNull(),
    driverSnapshot: json("driver_snapshot").$type<Record<string, unknown>>(),
    vehicleSnapshot: json("vehicle_snapshot").$type<Record<string, unknown>>(),
    paymentSnapshot: json("payment_snapshot").$type<Record<string, unknown>>(),
    pdfUrl: varchar("pdf_url", { length: 255 }),
    generatedAt: timestamp("generated_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    bookingUnique: uniqueIndex("itineraries_booking_unique").on(table.bookingId),
    agencyIdx: index("itineraries_agency_idx").on(table.agencyId)
  })
);

export const itineraryDays = mysqlTable(
  "itinerary_days",
  {
    id: id(),
    agencyId: agencyId(),
    itineraryId: refId("itinerary_id")
      .notNull()
      .references(() => itineraries.id, { onDelete: "cascade" }),
    dayNumber: int("day_number").notNull(),
    data: json("data").$type<Record<string, unknown>>().notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    itineraryDayUnique: uniqueIndex("itinerary_days_itinerary_day_unique").on(table.itineraryId, table.dayNumber),
    agencyIdx: index("itinerary_days_agency_idx").on(table.agencyId),
    itineraryIdx: index("itinerary_days_itinerary_idx").on(table.itineraryId)
  })
);

export const driverExpenses = mysqlTable(
  "driver_expenses",
  {
    id: id(),
    agencyId: agencyId(),
    driverId: refId("driver_id")
      .notNull()
      .references(() => drivers.id, { onDelete: "cascade" }),
    bookingId: refId("booking_id").references(() => bookings.id, { onDelete: "set null" }),
    expenseType: expenseTypeEnum("expense_type").notNull(),
    amount: money("amount").notNull(),
    dateTime: timestamp("date_time").defaultNow().notNull(),
    location: varchar("location", { length: 255 }),
    description: varchar("description", { length: 255 }),
    proofImageUrl: varchar("proof_image_url", { length: 255 }),
    paymentMode: paymentModeEnum("payment_mode").default("CASH").notNull(),
    status: expenseStatusEnum("status").default("PENDING").notNull(),
    approvedById: refId("approved_by_id").references(() => users.id, { onDelete: "set null" }),
    approvedAt: timestamp("approved_at"),
    rejectionReason: varchar("rejection_reason", { length: 255 }),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("driver_expenses_agency_idx").on(table.agencyId),
    driverIdx: index("driver_expenses_driver_idx").on(table.driverId),
    bookingIdx: index("driver_expenses_booking_idx").on(table.bookingId),
    statusIdx: index("driver_expenses_status_idx").on(table.status),
    dateIdx: index("driver_expenses_date_idx").on(table.dateTime)
  })
);

export const fastagAccounts = mysqlTable(
  "fastag_accounts",
  {
    id: id(),
    agencyId: agencyId(),
    vehicleId: refId("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    fastagId: varchar("fastag_id", { length: 255 }).notNull(),
    provider: varchar("provider", { length: 255 }).notNull(),
    currentBalance: money("current_balance").default("0").notNull(),
    lastSyncedAt: timestamp("last_synced_at"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("fastag_accounts_agency_idx").on(table.agencyId),
    fastagIdx: index("fastag_accounts_fastag_idx").on(table.fastagId)
  })
);

export const fastagTransactions = mysqlTable(
  "fastag_transactions",
  {
    id: id(),
    agencyId: agencyId(),
    fastagAccountId: refId("fastag_account_id")
      .notNull()
      .references(() => fastagAccounts.id, { onDelete: "cascade" }),
    vehicleId: refId("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    amount: money("amount").notNull(),
    tollPlaza: varchar("toll_plaza", { length: 255 }).notNull(),
    transactionDate: timestamp("transaction_date").notNull(),
    providerTransactionId: varchar("provider_transaction_id", { length: 255 }),
    rawPayload: json("raw_payload").$type<Record<string, unknown>>(),
    createdAt: createdAt()
  },
  (table) => ({
    agencyIdx: index("fastag_transactions_agency_idx").on(table.agencyId),
    accountIdx: index("fastag_transactions_account_idx").on(table.fastagAccountId),
    vehicleIdx: index("fastag_transactions_vehicle_idx").on(table.vehicleId),
    dateIdx: index("fastag_transactions_date_idx").on(table.transactionDate)
  })
);

export const gpsProviders = mysqlTable(
  "gps_providers",
  {
    id: id(),
    agencyId: agencyId(),
    name: varchar("name", { length: 255 }).notNull(),
    apiBaseUrl: varchar("api_base_url", { length: 255 }).notNull(),
    apiKeyEncrypted: varchar("api_key_encrypted", { length: 255 }).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("gps_providers_agency_idx").on(table.agencyId),
    activeIdx: index("gps_providers_active_idx").on(table.isActive)
  })
);

export const gpsVehicleMappings = mysqlTable(
  "gps_vehicle_mappings",
  {
    id: id(),
    agencyId: agencyId(),
    vehicleId: refId("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    providerId: refId("provider_id")
      .notNull()
      .references(() => gpsProviders.id, { onDelete: "cascade" }),
    deviceId: varchar("device_id", { length: 255 }).notNull(),
    lastLatitude: decimal("last_latitude", { precision: 10, scale: 7 }),
    lastLongitude: decimal("last_longitude", { precision: 10, scale: 7 }),
    lastSpeed: decimal("last_speed", { precision: 8, scale: 2 }),
    lastLocationAt: timestamp("last_location_at"),
    rawPayload: json("raw_payload").$type<Record<string, unknown>>(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyVehicleProviderUnique: uniqueIndex("gps_mappings_agency_vehicle_provider_unique").on(table.agencyId, table.vehicleId, table.providerId),
    agencyIdx: index("gps_mappings_agency_idx").on(table.agencyId),
    vehicleIdx: index("gps_mappings_vehicle_idx").on(table.vehicleId),
    providerIdx: index("gps_mappings_provider_idx").on(table.providerId)
  })
);

export const whatsappTemplates = mysqlTable(
  "whatsapp_templates",
  {
    id: id(),
    agencyId: agencyId(),
    name: varchar("name", { length: 255 }).notNull(),
    templateKey: varchar("template_key", { length: 255 }).notNull(),
    language: varchar("language", { length: 255 }).default("en").notNull(),
    body: varchar("body", { length: 255 }).notNull(),
    variables: json("variables").$type<string[]>(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyTemplateUnique: uniqueIndex("whatsapp_templates_agency_template_unique").on(table.agencyId, table.templateKey),
    agencyIdx: index("whatsapp_templates_agency_idx").on(table.agencyId),
    activeIdx: index("whatsapp_templates_active_idx").on(table.isActive)
  })
);

export const whatsappLogs = mysqlTable(
  "whatsapp_logs",
  {
    id: id(),
    agencyId: agencyId(),
    toNumber: varchar("to_number", { length: 255 }).notNull(),
    templateId: refId("template_id").references(() => whatsappTemplates.id, { onDelete: "set null" }),
    message: varchar("message", { length: 255 }).notNull(),
    documentUrl: varchar("document_url", { length: 255 }),
    status: whatsappMessageStatusEnum("status").default("QUEUED").notNull(),
    providerMessageId: varchar("provider_message_id", { length: 255 }),
    errorMessage: varchar("error_message", { length: 255 }),
    sentAt: timestamp("sent_at"),
    deliveredAt: timestamp("delivered_at"),
    readAt: timestamp("read_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("whatsapp_logs_agency_idx").on(table.agencyId),
    templateIdx: index("whatsapp_logs_template_idx").on(table.templateId),
    statusIdx: index("whatsapp_logs_status_idx").on(table.status)
  })
);

export const whatsappConnections = mysqlTable(
  "whatsapp_connections",
  {
    id: id(),
    agencyId: agencyId(),
    businessName: varchar("business_name", { length: 255 }).notNull(),
    phoneNumber: varchar("phone_number", { length: 255 }).notNull(),
    phoneNumberId: varchar("phone_number_id", { length: 255 }).notNull(),
    businessAccountId: varchar("business_account_id", { length: 255 }),
    accessToken: text("access_token").notNull(),
    webhookVerifyToken: varchar("webhook_verify_token", { length: 255 }),
    status: whatsappConnectionStatusEnum("status").default("CONNECTED").notNull(),
    connectedAt: timestamp("connected_at").defaultNow().notNull(),
    disconnectedAt: timestamp("disconnected_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyUnique: uniqueIndex("whatsapp_connections_agency_unique").on(table.agencyId),
    agencyIdx: index("whatsapp_connections_agency_idx").on(table.agencyId),
    statusIdx: index("whatsapp_connections_status_idx").on(table.status)
  })
);

export const gmailConnections = mysqlTable(
  "gmail_connections",
  {
    id: id(),
    agencyId: agencyId(),
    senderName: varchar("sender_name", { length: 255 }).notNull(),
    senderEmail: varchar("sender_email", { length: 255 }).notNull(),
    appPassword: text("app_password").notNull(),
    smtpHost: varchar("smtp_host", { length: 255 }).default("smtp.gmail.com").notNull(),
    smtpPort: int("smtp_port").default(587).notNull(),
    status: gmailConnectionStatusEnum("status").default("CONNECTED").notNull(),
    connectedAt: timestamp("connected_at").defaultNow().notNull(),
    disconnectedAt: timestamp("disconnected_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyUnique: uniqueIndex("gmail_connections_agency_unique").on(table.agencyId),
    agencyIdx: index("gmail_connections_agency_idx").on(table.agencyId),
    statusIdx: index("gmail_connections_status_idx").on(table.status)
  })
);

export const gmailTemplates = mysqlTable(
  "gmail_templates",
  {
    id: id(),
    agencyId: agencyId(),
    name: varchar("name", { length: 255 }).notNull(),
    subject: varchar("subject", { length: 255 }).notNull(),
    body: text("body").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyNameUnique: uniqueIndex("gmail_templates_agency_name_unique").on(table.agencyId, table.name),
    agencyIdx: index("gmail_templates_agency_idx").on(table.agencyId),
    activeIdx: index("gmail_templates_active_idx").on(table.isActive)
  })
);

export const gmailLogs = mysqlTable(
  "gmail_logs",
  {
    id: id(),
    agencyId: agencyId(),
    templateId: refId("template_id").references(() => gmailTemplates.id, { onDelete: "set null" }),
    toEmail: varchar("to_email", { length: 255 }).notNull(),
    cc: varchar("cc", { length: 255 }),
    bcc: varchar("bcc", { length: 255 }),
    subject: varchar("subject", { length: 255 }).notNull(),
    body: text("body").notNull(),
    status: gmailMessageStatusEnum("status").default("QUEUED").notNull(),
    providerMessageId: varchar("provider_message_id", { length: 255 }),
    errorMessage: varchar("error_message", { length: 255 }),
    sentAt: timestamp("sent_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("gmail_logs_agency_idx").on(table.agencyId),
    templateIdx: index("gmail_logs_template_idx").on(table.templateId),
    statusIdx: index("gmail_logs_status_idx").on(table.status),
    createdAtIdx: index("gmail_logs_created_at_idx").on(table.createdAt)
  })
);

export const notifications = mysqlTable(
  "notifications",
  {
    id: id(),
    agencyId: refId("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
    userId: refId("user_id").references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    message: varchar("message", { length: 255 }).notNull(),
    type: notificationTypeEnum("type").default("INFO").notNull(),
    isRead: boolean("is_read").default(false).notNull(),
    metadata: json("metadata").$type<Record<string, unknown>>(),
    createdAt: createdAt(),
    readAt: timestamp("read_at")
  },
  (table) => ({
    agencyIdx: index("notifications_agency_idx").on(table.agencyId),
    userIdx: index("notifications_user_idx").on(table.userId),
    readIdx: index("notifications_read_idx").on(table.isRead),
    createdAtIdx: index("notifications_created_at_idx").on(table.createdAt)
  })
);

export const auditLogs = mysqlTable(
  "audit_logs",
  {
    id: id(),
    agencyId: refId("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
    userId: refId("user_id").references(() => users.id, { onDelete: "set null" }),
    action: varchar("action", { length: 255 }).notNull(),
    entityType: varchar("entity_type", { length: 255 }).notNull(),
    entityId: varchar("entity_id", { length: 255 }),
    severity: auditSeverityEnum("severity").default("LOW").notNull(),
    module: varchar("module", { length: 255 }).default("SYSTEM").notNull(),
    description: varchar("description", { length: 255 }),
    oldValues: json("old_values").$type<Record<string, unknown>>(),
    newValues: json("new_values").$type<Record<string, unknown>>(),
    metadata: json("metadata").$type<Record<string, unknown>>(),
    requestId: varchar("request_id", { length: 255 }),
    sessionId: varchar("session_id", { length: 255 }),
    ipAddress: varchar("ip_address", { length: 255 }),
    userAgent: varchar("user_agent", { length: 255 }),
    createdAt: createdAt()
  },
  (table) => ({
    agencyIdx: index("audit_logs_agency_idx").on(table.agencyId),
    userIdx: index("audit_logs_user_idx").on(table.userId),
    severityIdx: index("audit_logs_severity_idx").on(table.severity),
    moduleIdx: index("audit_logs_module_idx").on(table.module),
    entityIdx: index("audit_logs_entity_idx").on(table.entityType, table.entityId),
    createdAtIdx: index("audit_logs_created_at_idx").on(table.createdAt)
  })
);

export const activityLogs = mysqlTable(
  "activity_logs",
  {
    id: id(),
    agencyId: refId("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
    userId: refId("user_id").references(() => users.id, { onDelete: "set null" }),
    module: varchar("module", { length: 255 }).notNull(),
    action: varchar("action", { length: 255 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    description: varchar("description", { length: 255 }),
    entityType: varchar("entity_type", { length: 255 }),
    entityId: varchar("entity_id", { length: 255 }),
    metadata: json("metadata").$type<Record<string, unknown>>(),
    createdAt: createdAt()
  },
  (table) => ({
    agencyIdx: index("activity_logs_agency_idx").on(table.agencyId),
    userIdx: index("activity_logs_user_idx").on(table.userId),
    moduleIdx: index("activity_logs_module_idx").on(table.module),
    entityIdx: index("activity_logs_entity_idx").on(table.entityType, table.entityId),
    createdAtIdx: index("activity_logs_created_at_idx").on(table.createdAt)
  })
);

export const jobLogs = mysqlTable(
  "job_logs",
  {
    id: id(),
    agencyId: refId("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
    queueName: varchar("queue_name", { length: 255 }).notNull(),
    jobName: varchar("job_name", { length: 255 }).notNull(),
    jobId: varchar("job_id", { length: 255 }),
    status: jobStatusEnum("status").default("QUEUED").notNull(),
    attempts: int("attempts").default(0).notNull(),
    maxAttempts: int("max_attempts").default(3).notNull(),
    payload: json("payload").$type<Record<string, unknown>>().notNull(),
    result: json("result").$type<Record<string, unknown>>(),
    errorMessage: varchar("error_message", { length: 255 }),
    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),
    failedAt: timestamp("failed_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("job_logs_agency_idx").on(table.agencyId),
    queueIdx: index("job_logs_queue_idx").on(table.queueName),
    jobIdx: index("job_logs_job_idx").on(table.jobId),
    statusIdx: index("job_logs_status_idx").on(table.status),
    createdAtIdx: index("job_logs_created_at_idx").on(table.createdAt)
  })
);

export const scheduledJobs = mysqlTable(
  "scheduled_jobs",
  {
    id: id(),
    agencyId: refId("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    queueName: varchar("queue_name", { length: 255 }).notNull(),
    cronExpression: varchar("cron_expression", { length: 255 }).notNull(),
    isEnabled: boolean("is_enabled").default(true).notNull(),
    lastRunAt: timestamp("last_run_at"),
    nextRunAt: timestamp("next_run_at"),
    metadata: json("metadata").$type<Record<string, unknown>>().default({}).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("scheduled_jobs_agency_idx").on(table.agencyId),
    queueIdx: index("scheduled_jobs_queue_idx").on(table.queueName),
    enabledIdx: index("scheduled_jobs_enabled_idx").on(table.isEnabled),
    nameUnique: uniqueIndex("scheduled_jobs_agency_name_unique").on(table.agencyId, table.name)
  })
);

export const platformSettings = mysqlTable("platform_settings", {
  id: id(),
  key: varchar("key", { length: 255 }).notNull(),
  value: json("value").$type<Record<string, unknown>>().notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt()
}, (table) => ({
  keyUnique: uniqueIndex("platform_settings_key_unique").on(table.key)
}));

export const fileAssets = mysqlTable(
  "file_assets",
  {
    id: id(),
    agencyId: refId("agency_id").references(() => agencies.id, { onDelete: "cascade" }),
    uploadedById: refId("uploaded_by_id").references(() => users.id, { onDelete: "set null" }),
    type: fileAssetTypeEnumExtended("type").notNull(),
    fileName: varchar("file_name", { length: 255 }).notNull(),
    fileUrl: varchar("file_url", { length: 255 }).notNull(),
    storageKey: varchar("storage_key", { length: 255 }).notNull().default(""),
    bucket: varchar("bucket", { length: 255 }).notNull().default(""),
    visibility: fileVisibilityEnum("visibility").default("PRIVATE").notNull(),
    mimeType: varchar("mime_type", { length: 255 }).notNull(),
    size: int("size").notNull(),
    checksum: varchar("checksum", { length: 255 }),
    width: int("width"),
    height: int("height"),
    relatedEntityType: varchar("related_entity_type", { length: 255 }),
    relatedEntityId: varchar("related_entity_id", { length: 255 }),
    metadata: json("metadata").$type<Record<string, unknown>>().default({}).notNull(),
    deletedAt: deletedAt(),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (table) => ({
    agencyIdx: index("file_assets_agency_idx").on(table.agencyId),
    uploadedByIdx: index("file_assets_uploaded_by_idx").on(table.uploadedById),
    typeIdx: index("file_assets_type_idx").on(table.type),
    visibilityIdx: index("file_assets_visibility_idx").on(table.visibility),
    relatedIdx: index("file_assets_related_idx").on(table.relatedEntityType, table.relatedEntityId),
    createdAtIdx: index("file_assets_created_at_idx").on(table.createdAt)
  })
);

export const agenciesRelations = relations(agencies, ({ many }) => ({
  users: many(users),
  customers: many(customers),
  packages: many(packages),
  bookings: many(bookings),
  bankAccounts: many(agencyBankAccounts)
}));

export const agencyBankAccountsRelations = relations(agencyBankAccounts, ({ one }) => ({
  agency: one(agencies, { fields: [agencyBankAccounts.agencyId], references: [agencies.id] })
}));

export const usersRelations = relations(users, ({ one }) => ({
  agency: one(agencies, { fields: [users.agencyId], references: [agencies.id] }),
  role: one(roles, { fields: [users.roleId], references: [roles.id] })
}));

function documentTable<TName extends string>(name: TName, reference: () => AnyMySqlColumn, fkName: string) {
  return mysqlTable(
    name,
    {
      id: id(),
      agencyId: agencyId(),
      [fkName]: refId(fkName)
        .notNull()
        .references(reference, { onDelete: "cascade" }),
      title: varchar("title", { length: 255 }).notNull(),
      fileUrl: varchar("file_url", { length: 255 }).notNull(),
      expiryDate: timestamp("expiry_date"),
      createdAt: createdAt(),
      updatedAt: updatedAt()
    },
    (table) => ({
      agencyIdx: index(`${name}_agency_idx`).on(table.agencyId),
      ownerIdx: index(`${name}_owner_idx`).on(table[fkName])
    })
  );
}

function onePerPackageDayTable<TName extends string, TColumns extends Record<string, ReturnType<typeof varchar> | ReturnType<typeof boolean> | ReturnType<typeof json> | ReturnType<typeof refId> | ReturnType<typeof decimal>>>(
  name: TName,
  columns: TColumns
) {
  return mysqlTable(
    name,
    {
      id: id(),
      agencyId: agencyId(),
      packageDayId: refId("package_day_id")
        .notNull()
        .references(() => packageDays.id, { onDelete: "cascade" }),
      ...columns,
      createdAt: createdAt(),
      updatedAt: updatedAt()
    },
    (table) => ({
      packageDayUnique: uniqueIndex(`${name}_package_day_unique`).on(table.packageDayId),
      agencyIdx: index(`${name}_agency_idx`).on(table.agencyId)
    })
  );
}

export const updateTimestamp = sql`now()`;
