import "dotenv/config";
import { expect, test, type Page } from "@playwright/test";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";

const password = "Admin@123";
const suffix = `${Date.now()}`;

const ids = {
  superAdmin: "10000000-0000-4000-8000-000000000001",
  plan: "10000000-0000-4000-8000-000000000002",
  agency: "10000000-0000-4000-8000-000000000003",
  agencyAdmin: "10000000-0000-4000-8000-000000000004",
  driverUser: "10000000-0000-4000-8000-000000000005",
  driver: "10000000-0000-4000-8000-000000000006"
};

const creds = {
  superAdmin: { email: "e2e-super-admin@travelcrm.test", password },
  agencyAdmin: { email: "e2e-agency-admin@travelcrm.test", password },
  driver: { email: "e2e-driver@travelcrm.test", password }
};

const moduleKeys = [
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
  "FASTAG",
  "GPS",
  "LANDING_PAGE",
  "NOTIFICATIONS"
];

const superAdminPages = [
  "/super-admin/dashboard",
  "/super-admin/agencies",
  "/super-admin/agencies/new",
  "/super-admin/agencies/pending",
  "/super-admin/billing",
  "/super-admin/billing/plans",
  "/super-admin/billing/subscriptions",
  "/super-admin/billing/payments",
  "/super-admin/billing/invoices",
  "/super-admin/billing/usage",
  "/super-admin/payments",
  "/super-admin/reports",
  "/super-admin/analytics",
  "/super-admin/notifications",
  "/super-admin/notifications/new",
  "/super-admin/alerts",
  "/super-admin/audit-logs",
  "/super-admin/activity",
  "/super-admin/security-events",
  "/super-admin/jobs",
  "/super-admin/jobs/failed",
  "/super-admin/jobs/queues",
  "/super-admin/files",
  "/super-admin/module-controls",
  "/super-admin/settings",
  "/super-admin/system",
  "/super-admin/health"
];

const agencyPages = [
  "/agency/dashboard",
  "/agency/customers",
  "/agency/customers/new",
  "/agency/leads",
  "/agency/leads/new",
  "/agency/leads/kanban",
  "/agency/bookings",
  "/agency/bookings/new",
  "/agency/bookings/calendar",
  "/agency/bookings/status-board",
  "/agency/assignments",
  "/agency/payments",
  "/agency/expenses",
  "/agency/packages",
  "/agency/packages/new",
  "/agency/itineraries",
  "/agency/itinerary-templates",
  "/agency/customizations",
  "/agency/drivers",
  "/agency/drivers/new",
  "/agency/vehicles",
  "/agency/vehicles/new",
  "/agency/vehicle-categories",
  "/agency/vehicle-categories/new",
  "/agency/fastag",
  "/agency/gps",
  "/agency/whatsapp",
  "/agency/notifications",
  "/agency/alerts",
  "/agency/reports",
  "/agency/settings",
  "/agency/settings/billing",
  "/agency/settings/jobs",
  "/agency/settings/permissions",
  "/agency/settings/roles",
  "/agency/settings/roles/new",
  "/agency/settings/usage",
  "/agency/audit-logs",
  "/agency/activity",
  "/agency/files"
];

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  const db = await mysql.createConnection(process.env.DATABASE_URL ?? "");
  const hash = await bcrypt.hash(password, 12);
  try {
    await db.query("delete from users where email like 'e2e-%@travelcrm.test'");
    await db.query("delete from agencies where slug like 'e2e-%'");
    await db.query("delete from subscription_plans where name like 'E2E %'");

    await db.query(
      "insert into subscription_plans (id, name, description, price_monthly, price_yearly, max_users, max_drivers, max_vehicles, max_packages, modules, is_active) values (?, ?, ?, ?, ?, ?, ?, ?, ?, cast(? as json), true)",
      [ids.plan, "E2E Base Plan", "Frontend audit seed plan", "1999.00", "19990.00", 50, 50, 50, 50, JSON.stringify(moduleKeys)]
    );
    await db.query(
      "insert into agencies (id, name, slug, owner_name, owner_email, owner_phone, business_email, business_phone, city, state, country, status) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')",
      [ids.agency, "E2E Active Agency", "e2e-active-agency", "E2E Owner", creds.agencyAdmin.email, "+910000000001", "e2e-agency@travelcrm.test", "+910000000002", "Delhi", "Delhi", "India"]
    );
    await db.query("insert into agency_subscriptions (agency_id, plan_id, status, expires_at) values (?, ?, 'ACTIVE', date_add(now(), interval 1 year))", [ids.agency, ids.plan]);
    for (const moduleKey of moduleKeys) {
      await db.query("insert into agency_modules (agency_id, module_key, is_enabled) values (?, ?, true)", [ids.agency, moduleKey]);
    }
    await db.query(
      "insert into users (id, name, email, mobile, password_hash, user_role, is_active) values (?, ?, ?, ?, ?, 'SUPER_ADMIN', true)",
      [ids.superAdmin, "E2E Super Admin", creds.superAdmin.email, "+910000000003", hash]
    );
    await db.query(
      "insert into users (id, agency_id, name, email, mobile, password_hash, user_role, is_active) values (?, ?, ?, ?, ?, ?, 'AGENCY_ADMIN', true)",
      [ids.agencyAdmin, ids.agency, "E2E Agency Admin", creds.agencyAdmin.email, "+910000000004", hash]
    );
    await db.query(
      "insert into users (id, agency_id, name, email, mobile, password_hash, user_role, is_active) values (?, ?, ?, ?, ?, ?, 'DRIVER', true)",
      [ids.driverUser, ids.agency, "E2E Driver", creds.driver.email, "+910000000005", hash]
    );
    await db.query(
      "insert into drivers (id, agency_id, user_id, name, mobile, email, license_number, status) values (?, ?, ?, ?, ?, ?, ?, 'AVAILABLE')",
      [ids.driver, ids.agency, ids.driverUser, "E2E Driver", "+910000000005", creds.driver.email, "E2E-DL-001"]
    );
  } finally {
    await db.end();
  }
});

test("public agency registration renders and submits to pending approval", async ({ page }) => {
  test.setTimeout(60_000);
  await gotoHealthy(page, "/register-agency");
  const email = `e2e-registered-${suffix}@travelcrm.test`;
  await page.getByLabel("Agency name").fill(`E2E Registered Agency ${suffix}`);
  await page.getByLabel("Owner name").fill("E2E Registered Owner");
  await page.getByLabel("Owner email").fill(email);
  await page.getByLabel("Owner mobile").fill("+910000000101");
  await page.getByLabel("Business email").fill(email);
  await page.getByLabel("Business phone").fill("+910000000102");
  await page.getByLabel("City").fill("Mumbai");
  await page.getByLabel("State").fill("Maharashtra");
  await page.getByLabel("Address").fill("Frontend audit address");
  await page.getByLabel("Password").fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: "Submit Registration" }).click();
  await expect(page).toHaveURL(/\/agency\/pending-approval/);
  await expect(page.getByText(/pending|approval/i)).toBeVisible();
});

test("super admin can log in, render pages, create plan, and manage agency statuses", async ({ page }) => {
  test.setTimeout(180_000);
  await login(page, "/login", creds.superAdmin, /\/super-admin\/dashboard/);
  await smokePages(page, superAdminPages);

  const planName = `E2E UI Plan ${suffix}`;
  await gotoHealthy(page, "/super-admin/subscription-plans");
  await page.getByLabel("Plan name").fill(planName);
  await page.getByLabel("Monthly price").fill("2999");
  await page.getByLabel("Yearly price").fill("29990");
  await page.getByLabel("Max users").fill("25");
  await page.getByLabel("Max drivers").fill("25");
  await page.getByLabel("Max vehicles").fill("25");
  await page.getByLabel("Max packages").fill("25");
  await page.getByLabel("Description").fill("Created by frontend audit");
  await page.getByRole("button", { name: "Create plan" }).click();
  await page.waitForLoadState("networkidle");
  await gotoHealthy(page, "/super-admin/subscription-plans");
  await expect(page.getByText(planName)).toBeVisible();

  const approveAgency = await createAgencyFromUi(page, `e2e-ui-approve-${suffix}`, "PENDING");
  await approveAgencyFromDetail(page, approveAgency.name);

  const rejectAgency = await createAgencyFromUi(page, `e2e-ui-reject-${suffix}`, "PENDING");
  await rejectAgencyFromDetail(page, rejectAgency.name);

  const suspendAgency = await createAgencyFromUi(page, `e2e-ui-suspend-${suffix}`, "ACTIVE");
  await suspendAgencyFromDetail(page, suspendAgency.name);

  await expectRoleRedirect(page, "/agency/dashboard", /\/super-admin\/dashboard/);
  await logout(page);
});

test("agency admin can log in, render pages, create package/customer/lead/driver/category, and stay out of super admin", async ({ page }) => {
  test.setTimeout(180_000);
  await login(page, "/login", creds.agencyAdmin, /\/agency\/dashboard/);
  await smokePages(page, agencyPages);

  const packageTitle = `E2E Package ${suffix}`;
  await gotoHealthy(page, "/agency/packages/new");
  await page.getByLabel("Title").fill(packageTitle);
  await page.getByLabel("Destination").fill("Goa");
  await page.getByLabel("Duration").fill("3 days / 2 nights");
  await page.getByLabel("Days").fill("3");
  await page.getByLabel("Nights").fill("2");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Starting price").fill("12000");
  await page.getByLabel("Final price").fill("10000");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Short description").fill("Frontend package creation audit.");
  await page.getByRole("button", { name: "Save Draft" }).click();
  await expect(page).toHaveURL(/\/agency\/packages\/[0-9a-f-]+/);
  await expect(page.getByText(packageTitle)).toBeVisible();

  const customerName = `E2E Customer ${suffix}`;
  await gotoHealthy(page, "/agency/customers/new");
  await page.getByLabel("Name").fill(customerName);
  await page.getByLabel("Mobile").fill("+910000000201");
  await page.getByLabel("Email").fill(`e2e-customer-${suffix}@travelcrm.test`);
  await page.getByRole("button", { name: "Save Customer" }).click();
  await expect(page).toHaveURL(/\/agency\/customers\/[0-9a-f-]+/);
  await expect(page.getByText(customerName)).toBeVisible();

  const leadName = `E2E Lead ${suffix}`;
  await gotoHealthy(page, "/agency/leads/new");
  await page.getByLabel("Name").fill(leadName);
  await page.getByLabel("Phone").fill("+910000000202");
  await page.getByLabel("Destination").fill("Kerala");
  await page.getByLabel("Persons").fill("2");
  await page.getByRole("button", { name: "Save Lead" }).click();
  await expect(page).toHaveURL(/\/agency\/leads\/[0-9a-f-]+/);
  await expect(page.getByText(leadName)).toBeVisible();

  const categoryName = `E2E Sedan ${suffix}`;
  await gotoHealthy(page, "/agency/vehicle-categories/new");
  await page.getByLabel("Name").fill(categoryName);
  await page.getByLabel("Seating").fill("4");
  await page.getByLabel("Base rate").fill("1000");
  await page.getByLabel("Per km rate").fill("20");
  await page.getByLabel("Per day rate").fill("2500");
  await page.getByRole("button", { name: "Create category" }).click();
  await page.waitForLoadState("networkidle");
  await gotoHealthy(page, "/agency/vehicle-categories");
  await expect(page.getByText(categoryName)).toBeVisible();

  const driverName = `E2E Created Driver ${suffix}`;
  await gotoHealthy(page, "/agency/drivers/new");
  await page.getByLabel("Name").fill(driverName);
  await page.getByLabel("Mobile").fill("+910000000203");
  await page.getByLabel("License number").fill(`E2E-DL-${suffix}`);
  await page.getByRole("button", { name: "Create driver" }).click();
  await page.waitForLoadState("networkidle");
  await gotoHealthy(page, "/agency/drivers");
  await expect(page.getByText(driverName)).toBeVisible();

  await expectRoleRedirect(page, "/super-admin/dashboard", /\/agency\/dashboard/);
  await logout(page);
});

test("driver can log in, use driver dashboard actions, and is blocked from agency/super-admin areas", async ({ page }) => {
  test.setTimeout(60_000);
  await login(page, "/driver/login", creds.driver, /\/driver\/dashboard/);
  await expect(page.getByRole("heading", { name: "Jaipur airport pickup" })).toBeVisible();
  for (const label of ["Navigate", "Call guest", "Vehicle check", "Submit expense", "Complete trip"]) {
    await expect(page.getByRole("button", { name: label })).toBeVisible();
  }
  await expectRoleRedirect(page, "/agency/dashboard", /\/driver\/dashboard/);
  await expectRoleRedirect(page, "/super-admin/dashboard", /\/driver\/dashboard/);
});

async function login(page: Page, path: string, user: { email: string; password: string }, expectedUrl: RegExp) {
  await page.context().clearCookies();
  await gotoHealthy(page, path);
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(expectedUrl);
}

async function logout(page: Page) {
  await page.getByLabel("Profile menu").click();
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login/);
}

async function smokePages(page: Page, paths: string[]) {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  for (const path of paths) {
    await gotoHealthy(page, path);
    await expect(page.locator("body")).not.toContainText("Application error");
    await expect(page.locator("body")).not.toContainText("This page could not be found");
  }
  expect(pageErrors).toEqual([]);
}

async function gotoHealthy(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.status(), `${path} returned ${response?.status()}`).toBeLessThan(400);
  await page.waitForLoadState("domcontentloaded");
}

async function expectRoleRedirect(page: Page, path: string, expected: RegExp) {
  await page.goto(path);
  await expect(page).toHaveURL(expected);
}

async function createAgencyFromUi(page: Page, slug: string, status: "PENDING" | "ACTIVE") {
  const name = `E2E ${status.toLowerCase()} ${slug}`;
  await gotoHealthy(page, "/super-admin/agencies/new");
  await page.getByLabel("Agency name").fill(name);
  await page.getByLabel("Slug").fill(slug);
  await page.getByLabel("Owner name").fill("E2E Owner");
  await page.getByLabel("Owner email").fill(`${slug}@travelcrm.test`);
  await page.getByLabel("Owner phone").fill("+910000000301");
  await page.getByLabel("Country").fill("India");
  await page.getByLabel("Status").selectOption(status);
  await page.getByRole("button", { name: "Create agency" }).click();
  await page.waitForLoadState("networkidle");
  await gotoHealthy(page, "/super-admin/agencies");
  await expect(page.getByText(name)).toBeVisible();
  return { name, slug };
}

async function openAgencyDetailByName(page: Page, name: string) {
  await gotoHealthy(page, "/super-admin/agencies");
  const row = page.getByRole("row").filter({ hasText: name });
  await row.getByRole("link").click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
}

async function approveAgencyFromDetail(page: Page, name: string) {
  await openAgencyDetailByName(page, name);
  await page.getByRole("button", { name: /^Approve$/ }).click();
  await page.getByRole("button", { name: "Approve agency" }).click();
  await page.waitForLoadState("networkidle");
  await openAgencyDetailByName(page, name);
  await expect(page.getByText("ACTIVE").first()).toBeVisible();
}

async function rejectAgencyFromDetail(page: Page, name: string) {
  await openAgencyDetailByName(page, name);
  await page.getByRole("button", { name: /^Reject$/ }).click();
  await page.getByPlaceholder("Reason for rejection").fill("Rejected by frontend audit");
  await page.getByRole("button", { name: "Reject agency" }).click();
  await page.waitForLoadState("networkidle");
  await openAgencyDetailByName(page, name);
  await expect(page.getByText("REJECTED").first()).toBeVisible();
}

async function suspendAgencyFromDetail(page: Page, name: string) {
  await openAgencyDetailByName(page, name);
  await page.getByRole("button", { name: "Suspend" }).click();
  await page.waitForLoadState("networkidle");
  await openAgencyDetailByName(page, name);
  await expect(page.getByText("SUSPENDED").first()).toBeVisible();
}
