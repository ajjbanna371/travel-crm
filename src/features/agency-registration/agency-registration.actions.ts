"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { and, eq, isNull, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { agencies, notifications, roles, users } from "@/db/schema";
import { agencyRegistrationSchema } from "@/features/agency-registration/agency-registration.schema";
import { createAuditLog } from "@/lib/audit";
import { hashPassword } from "@/lib/password";

export type AgencyRegistrationState = {
  success: boolean;
  error?: string;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function uniqueSlug(base: string) {
  const cleanBase = slugify(base) || `agency-${Date.now()}`;
  let candidate = cleanBase;
  let suffix = 2;

  while (true) {
    const [existing] = await db.select({ id: agencies.id }).from(agencies).where(eq(agencies.slug, candidate)).limit(1);
    if (!existing) return candidate;
    candidate = `${cleanBase}-${suffix}`;
    suffix += 1;
  }
}

export async function registerAgencyAction(_: AgencyRegistrationState, formData: FormData): Promise<AgencyRegistrationState> {
  const parsed = agencyRegistrationSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid registration details." };
  }

  const input = parsed.data;
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.email, input.ownerEmail), isNull(users.deletedAt)))
    .limit(1);
  if (existing.length) return { success: false, error: "A user with this owner email already exists." };

  const existingAgency = await db
    .select({ id: agencies.id })
    .from(agencies)
    .where(eq(agencies.ownerEmail, input.ownerEmail))
    .limit(1);
  if (existingAgency.length) return { success: false, error: "An agency with this email already exists." };

  const slug = await uniqueSlug(input.agencyName);
  const passwordHash = await hashPassword(input.password);

  const result = await db.transaction(async (tx) => {
    const agency = {
      id: randomUUID(),
      name: input.agencyName,
      slug,
      ownerName: input.ownerName,
      ownerEmail: input.ownerEmail,
      ownerPhone: input.ownerMobile,
      businessEmail: null,
      businessPhone: null,
      address: null,
      city: null,
      state: null,
      country: input.country || "India",
      status: "PENDING" as const
    };

    await tx.execute(sql`
      insert into agencies (
        id,
        name,
        slug,
        owner_name,
        owner_email,
        owner_phone,
        business_email,
        business_phone,
        address,
        city,
        state,
        country,
        status
      )
      values (
        ${agency.id},
        ${agency.name},
        ${agency.slug},
        ${agency.ownerName},
        ${agency.ownerEmail},
        ${agency.ownerPhone},
        ${agency.businessEmail},
        ${agency.businessPhone},
        ${agency.address},
        ${agency.city},
        ${agency.state},
        ${agency.country},
        ${agency.status}
      )
    `);

    const adminRole = { id: randomUUID() };
    await tx.insert(roles).values({ id: adminRole.id, agencyId: agency.id, name: "Admin", description: "Agency administrator", isSystem: true });

    const owner = { id: randomUUID(), email: input.ownerEmail };
    await tx.insert(users).values({
      id: owner.id,
      agencyId: agency.id,
      roleId: adminRole.id,
      name: input.ownerName,
      email: input.ownerEmail,
      mobile: input.ownerMobile,
      passwordHash,
      userRole: "AGENCY_ADMIN",
      isActive: false
    });

    await tx.insert(notifications).values({
      agencyId: null,
      title: "New agency registration",
      message: `${input.agencyName} is pending approval.`,
      type: "INFO",
      metadata: { agencyId: agency.id, ownerUserId: owner.id }
    });

    return { agency, owner };
  });

  await createAuditLog({
    agencyId: result.agency.id,
    userId: result.owner.id,
    action: "AGENCY_REGISTERED",
    entityType: "Agency",
    entityId: result.agency.id,
    severity: "MEDIUM",
    module: "AGENCY",
    description: "Agency self-registration submitted for Super Admin approval.",
    newValues: { name: result.agency.name, status: result.agency.status, ownerEmail: result.agency.ownerEmail }
  });

  revalidatePath("/super-admin/dashboard");
  revalidatePath("/super-admin/agencies");
  revalidatePath("/super-admin/agencies/pending");

  redirect("/agency/pending-approval");
}
