"use server";

import { requireRole } from "@/lib/auth/guards";
import { TherapistSearchSchema } from "@/lib/validation/therapist";
import { searchTherapists } from "@/lib/db/queries/therapists";
import { redis } from "@/lib/redis/client";
import { rateLimits, checkRateLimit } from "@/lib/redis/limits";
import { createHash } from "crypto";

function hashFilters(filters: Record<string, unknown>): string {
  return createHash("sha256")
    .update(JSON.stringify(filters))
    .digest("hex")
    .slice(0, 16);
}

export async function searchTherapistsAction(raw: unknown) {
  const { user } = await requireRole(["parent"]);
  await checkRateLimit(rateLimits.discovery, user.id);

  const input = TherapistSearchSchema.parse(raw);
  const cacheKey = `discovery:results:${hashFilters(input)}`;

  const cached = await redis.get<Awaited<ReturnType<typeof searchTherapists>>>(cacheKey);
  if (cached) return cached;

  const results = await searchTherapists(input);
  await redis.set(cacheKey, results, { ex: 30 });
  return results;
}
