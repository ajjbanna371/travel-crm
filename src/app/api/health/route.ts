import { NextResponse } from "next/server";
import { pool } from "@/db";
import { getRedisStatus } from "@/lib/redis";

export async function GET() {
  const timestamp = new Date().toISOString();
  const dbStatus = await pool
    .query("select 1 as ok")
    .then(() => ({ configured: Boolean(process.env.DATABASE_URL), status: "ok" }))
    .catch((error) => ({ configured: Boolean(process.env.DATABASE_URL), status: "error", error: error instanceof Error ? error.message : "Database error" }));
  const redisStatus = await getRedisStatus();
  return NextResponse.json({
    ok: dbStatus.status === "ok" && (redisStatus.status === "ready" || redisStatus.status === "wait" || redisStatus.status === "connect" || redisStatus.status === "Redis not configured"),
    service: "travel-crm",
    timestamp,
    database: dbStatus,
    redis: redisStatus
  });
}
