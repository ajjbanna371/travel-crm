import { drizzle } from "drizzle-orm/mysql2";
import { eq, sql } from "drizzle-orm";
import mysql from "mysql2/promise";
import * as schema from "@/db/schema";

const globalForDb = globalThis as unknown as {
  pool?: mysql.Pool;
};

const pool =
  globalForDb.pool ??
  mysql.createPool({
    uri: process.env.DATABASE_URL,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT ?? 10)
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pool = pool;
}

const rawDb = drizzle(pool, { schema, mode: "default" });

function getConfig(builder: unknown) {
  return (builder as { config?: { table?: any; where?: unknown } }).config;
}

function enhanceInsertBase(base: any, table: any) {
  if (!base.returning) {
    base.returning = async () => {
      const ids = await base.$returningId();
      if (!Array.isArray(ids) || ids.length === 0 || !table?.id) return [];
      return rawDb.select().from(table).where(eq(table.id, ids[0].id)).limit(1);
    };
  }
  if (!base.onConflictDoUpdate) {
    base.onConflictDoUpdate = (config: { set: Record<string, unknown> }) => base.onDuplicateKeyUpdate({ set: config.set });
  }
  if (!base.onConflictDoNothing) {
    base.onConflictDoNothing = () => base.onDuplicateKeyUpdate({ set: { id: sql`${table.id}` } });
  }
  return base;
}

function enhanceUpdateBase(base: any) {
  if (!base.returning) {
    base.returning = async () => {
      const config = getConfig(base);
      const table = config?.table;
      const where = config?.where;
      await base;
      if (!table) return [];
      const query = rawDb.select().from(table);
      return where ? query.where(where as never) : query;
    };
  }
  return base;
}

function enhanceDeleteBase(base: any) {
  if (!base.returning) {
    base.returning = async () => {
      const config = getConfig(base);
      const table = config?.table;
      const where = config?.where;
      const query = rawDb.select().from(table);
      const rows = table ? await (where ? query.where(where as never) : query) : [];
      await base;
      return rows;
    };
  }
  return base;
}

function enhanceInsertBuilder(builder: any, table: any) {
  const originalValues = builder.values.bind(builder);
  builder.values = (values: unknown) => enhanceInsertBase(originalValues(values), table);
  return builder;
}

function enhanceUpdateBuilder(builder: any) {
  const originalSet = builder.set.bind(builder);
  builder.set = (values: unknown) => enhanceUpdateBase(originalSet(values));
  return builder;
}

function enhanceDeleteBuilder(base: any) {
  const originalWhere = base.where?.bind(base);
  if (originalWhere) {
    base.where = (where: unknown) => enhanceDeleteBase(originalWhere(where));
  }
  return enhanceDeleteBase(base);
}

type LegacyDb = Omit<typeof rawDb, "insert" | "update" | "delete" | "transaction"> & {
  insert: (table: unknown) => any;
  update: (table: unknown) => any;
  delete: (table: unknown) => any;
  transaction: <T>(callback: (tx: LegacyDb) => Promise<T>) => Promise<T>;
};

function enhanceDb<T extends object>(targetDb: T): LegacyDb {
  return new Proxy(targetDb as any, {
  get(target, prop, receiver) {
    if (prop === "insert") {
      return (table: any) => enhanceInsertBuilder(target.insert(table), table);
    }
    if (prop === "update") {
      return (table: any) => enhanceUpdateBuilder(target.update(table));
    }
    if (prop === "delete") {
      return (table: any) => enhanceDeleteBuilder(target.delete(table));
    }
    if (prop === "transaction") {
      return (callback: (tx: LegacyDb) => Promise<unknown>) => target.transaction((tx: unknown) => callback(enhanceDb(tx as object)));
    }
    return Reflect.get(target, prop, receiver);
  }
}) as LegacyDb;
}

export const db = enhanceDb(rawDb);
export { pool };
