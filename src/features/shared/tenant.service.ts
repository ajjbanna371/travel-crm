import { and, eq, isNull, type AnyColumn, type SQL } from "drizzle-orm";
import { db } from "@/db";
import type { TenantContext } from "@/lib/tenant";

type TenantTable = {
  id: AnyColumn;
  agencyId: AnyColumn;
  deletedAt?: AnyColumn;
};

export async function findTenantRecordById<TTable extends TenantTable>(table: TTable, tenant: TenantContext, id: string) {
  const deletedFilter = table.deletedAt ? isNull(table.deletedAt) : undefined;
  return db
    .select()
    .from(table as never)
    .where(and(eq(table.id, id), eq(table.agencyId, tenant.agencyId), deletedFilter) as SQL)
    .limit(1);
}

export async function listTenantRecords<TTable extends TenantTable>(table: TTable, tenant: TenantContext) {
  const deletedFilter = table.deletedAt ? isNull(table.deletedAt) : undefined;
  return db
    .select()
    .from(table as never)
    .where(and(eq(table.agencyId, tenant.agencyId), deletedFilter) as SQL);
}

export async function createTenantRecord<TTable extends TenantTable>(table: TTable, tenant: TenantContext, values: Record<string, unknown>) {
  return db.insert(table as never).values({ ...values, agencyId: tenant.agencyId });
}

export async function updateTenantRecord<TTable extends TenantTable>(table: TTable, tenant: TenantContext, id: string, values: Record<string, unknown>) {
  return db
    .update(table as never)
    .set({ ...values, updatedAt: new Date() })
    .where(and(eq(table.id, id), eq(table.agencyId, tenant.agencyId)) as SQL);
}

export async function softDeleteTenantRecord<TTable extends TenantTable>(table: TTable, tenant: TenantContext, id: string) {
  if (!table.deletedAt) {
    throw new Error("Table does not support soft delete.");
  }

  return db
    .update(table as never)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(table.id, id), eq(table.agencyId, tenant.agencyId)) as SQL);
}
