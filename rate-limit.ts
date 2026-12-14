import "server-only";
import { headers } from "next/headers";

/**
 * Best-effort in-memory limiter for public forms (per server instance).
 * The database also enforces limits via a trigger (see schema.sql), which
 * holds across instances on serverless hosting.
 */
const hits = new Map<string, number[]>();

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export async function rateLimited(bucket: string, limit = 5, windowMs = 10 * 60_000) {
  const key = `${bucket}:${await clientIp()}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}
