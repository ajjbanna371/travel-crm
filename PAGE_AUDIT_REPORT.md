# Page Audit Report

Date: 2026-06-05

## Summary

The project now builds with Next.js 15 and Drizzle configured for MySQL. The production build generated 119 app routes successfully.

Quality gate results:

- TypeScript: passed with `npm run typecheck`
- Lint: passed with warnings only using `npm run lint`
- Build: passed with `npm run build`
- Drizzle generate: passed and created MySQL migration output under `drizzle/mysql`
- Drizzle migrate/seed: blocked by local MySQL service startup, not by application code

## Fixed Route Coverage

### Public Routes

- `/`
- `/about`
- `/contact`
- `/packages`
- `/packages/[slug]`
- `/packages/[slug]/book`
- `/packages/[slug]/customize`
- `/custom-package-request`
- `/reviews`
- `/agency-register`
- `/register-agency`
- `/login`
- `/super-admin/login`
- `/driver/login`

### Agency Routes

- `/agency/dashboard`
- `/agency/customers`
- `/agency/leads`
- `/agency/staff`
- `/agency/drivers`
- `/agency/vehicles`
- `/agency/vehicle-categories`
- `/agency/packages`
- `/agency/bookings`
- `/agency/assignments`
- `/agency/payments`
- `/agency/expenses`
- `/agency/itineraries`
- `/agency/itinerary-templates`
- `/agency/customizations`
- `/agency/whatsapp`
- `/agency/fastag`
- `/agency/gps`
- `/agency/reports`
- `/agency/notifications`
- `/agency/alerts`
- `/agency/files`
- `/agency/audit-logs`
- `/agency/activity`
- `/agency/settings`
- `/agency/settings/billing`
- `/agency/settings/jobs`
- `/agency/settings/permissions`
- `/agency/settings/roles`
- `/agency/settings/usage`
- `/agency/pending-approval`
- `/agency/unauthorized`

### Driver Routes

- `/driver`
- `/driver/dashboard`

### Super Admin Routes

- `/super-admin`
- `/super-admin/dashboard`
- `/super-admin/agencies`
- `/super-admin/agencies/new`
- `/super-admin/agencies/pending`
- `/super-admin/agencies/[id]`
- `/super-admin/agencies/[id]/edit`
- `/super-admin/billing`
- `/super-admin/billing/plans`
- `/super-admin/billing/plans/new`
- `/super-admin/billing/plans/[id]/edit`
- `/super-admin/billing/subscriptions`
- `/super-admin/billing/subscriptions/[agencyId]`
- `/super-admin/billing/payments`
- `/super-admin/billing/invoices`
- `/super-admin/billing/usage`
- `/super-admin/reports`
- `/super-admin/analytics`
- `/super-admin/notifications`
- `/super-admin/notifications/new`
- `/super-admin/alerts`
- `/super-admin/audit-logs`
- `/super-admin/audit-logs/[id]`
- `/super-admin/activity`
- `/super-admin/security-events`
- `/super-admin/jobs`
- `/super-admin/jobs/failed`
- `/super-admin/jobs/queues`
- `/super-admin/files`
- `/super-admin/settings`
- `/super-admin/system`
- `/super-admin/health`
- `/super-admin/search`
- `/super-admin/backups`
- `/super-admin/devops`
- `/super-admin/module-controls`
- `/super-admin/payments`
- `/super-admin/subscription-plans`

### API Routes

- `/api/health`
- `/api/uploads`
- `/api/uploads/delete`
- `/api/uploads/replace`
- `/api/uploads/signed-url`
- `/api/jobs/retry`
- `/api/jobs/status`
- `/api/cron/audit/cleanup`
- `/api/cron/billing/check-expiry`
- `/api/cron/cleanup`
- `/api/cron/fastag/sync`
- `/api/cron/gps/sync`
- `/api/cron/notifications/digest`
- `/api/cron/reminders/followups`
- `/api/agency/audit-logs/export`
- `/api/super-admin/audit-logs/export`

## Role And Sidebar Fixes

- Super Admin layout uses the Super Admin shell/sidebar variant.
- Agency layout uses the Agency shell/sidebar variant.
- Super Admin sidebar contains only `/super-admin/*` routes.
- Agency sidebar contains only `/agency/*` routes.
- Driver routes remain separate under `/driver/*`.
- `/agency/pending-approval` is outside the active agency dashboard layout so pending/rejected agencies can see status without entering protected agency features.

## Agency Registration And Approval Flow

- Public agency registration exists at `/agency-register` and `/register-agency`.
- Registration creates a `PENDING` agency and an `AGENCY_ADMIN` owner user.
- Pending/rejected agency users can authenticate only far enough to see `/agency/pending-approval`.
- Active agency access is still required for `/agency/*` dashboard routes.
- Super Admin can view and process pending agencies at `/super-admin/agencies/pending`.

## Drizzle And MySQL Fixes

- Database runtime uses `drizzle-orm/mysql2` with `mysql2/promise`.
- Drizzle config uses `dialect: "mysql"`.
- Schema uses MySQL table/column builders.
- Previous database-specific source patterns were removed from application source.
- Old incompatible migration artifacts were removed.
- MySQL migration output is generated under `drizzle/mysql`.

## Current Database Blocker

Local MySQL is not running. The MySQL error log shows:

```text
Invalid MySQL server downgrade: Cannot downgrade from 90600 to 80409.
```

This means the local MySQL data directory was created by MySQL 9.6.0, but the currently installed server is MySQL 8.4.9. MySQL refuses to start with that data directory.

Until MySQL starts, these commands cannot complete:

- `npm run db:migrate`
- `npm run db:seed`
- `npm run dev` against the real database

## Remaining Non-Fatal Warnings

- Next.js attempted to patch missing SWC lockfile metadata, but network access to `registry.npmjs.org` was unavailable. The build still passed.
- A few components use `<img>` instead of `next/image`.
- React Compiler skips memoization for known third-party hook APIs from TanStack Table and React Hook Form.

## Recommended Next Action

Fix the local MySQL server version/data-directory mismatch, then run:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Seed credentials after `npm run db:seed`:

- Super Admin: `superadmin@travelcrm.com` / `Admin@123`
- Demo Agency Admin: `admin@demoagency.com` / `Admin@123`
