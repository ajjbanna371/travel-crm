import IORedis from "ioredis";

let redisConnection: IORedis | null = null;

export function isRedisConfigured() {
  return Boolean(process.env.REDIS_URL);
}

export function getRedisConnection() {
  if (!isRedisConfigured()) return null;
  if (!redisConnection) {
    redisConnection = new IORedis(process.env.REDIS_URL!, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false
    });
  }
  return redisConnection;
}

export async function getRedisStatus() {
  const redis = getRedisConnection();
  if (!redis) return { configured: false, status: "Redis not configured" };
  return { configured: true, status: redis.status };
}
