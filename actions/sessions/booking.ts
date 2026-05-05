"use server";

import { db } from "@/lib/db/client";
import { sessions } from "@/lib/db/schema";
import { requireRole } from "@/lib/auth/guards";
import { RequestSessionSchema } from "@/lib/validation/sessions";
import { checkSlotConflict } from "@/lib/db/queries/sessions";
import { redis } from "@/lib/redis/client";
import { rateLimits, checkRateLimit } from "@/lib/redis/limits";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/utils/errors";

export async function requestSession(raw: unknown) {
  const input = RequestSessionSchema.parse(raw);
  const { user } = await requireRole(["parent"]);

  await checkRateLimit(rateLimits.booking, user.id);

  const scheduledAt = new Date(input.scheduledAt);
  const lockKey = `lock:slot:${input.therapistId}:${scheduledAt.toISOString()}`;

  // Distributed lock to prevent double-booking
  const acquired = await redis.set(lockKey, user.id, { nx: true, ex: 5 });
  if (!acquired) {
    throw new AppError("CONFLICT", "This slot was just booked. Please choose another time.", 409);
  }

  try {
    const hasConflict = await checkSlotConflict(
      input.therapistId,
      scheduledAt,
      input.durationMinutes
    );

    if (hasConflict) {
      throw new AppError("CONFLICT", "This time slot is no longer available.", 409);
    }

    const [session] = await db
      .insert(sessions)
      .values({
        childId: input.childId,
        therapistId: input.therapistId,
        parentId: user.id,
        scheduledAt,
        durationMinutes: input.durationMinutes,
        sessionType: input.sessionType,
        status: "requested",
      })
      .returning();

    revalidatePath("/sessions");
    return { ok: true, data: session };
  } finally {
    await redis.del(lockKey);
  }
}

export async function confirmSession(sessionId: string) {
  const { user } = await requireRole(["therapist", "doctor", "special_educator"]);

  const [session] = await db
    .update(sessions)
    .set({ status: "confirmed", updatedAt: new Date() })
    .where(
      and(eq(sessions.id, sessionId), eq(sessions.therapistId, user.id))
    )
    .returning();

  if (!session) throw new AppError("NOT_FOUND", "Session not found", 404);

  revalidatePath(`/sessions/${sessionId}`);
  return { ok: true, data: session };
}

export async function cancelSession(sessionId: string, reason: string) {
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator"]);

  const [session] = await db
    .update(sessions)
    .set({
      status: "cancelled",
      cancellationReason: reason,
      cancelledBy: user.id,
      updatedAt: new Date(),
    })
    .where(eq(sessions.id, sessionId))
    .returning();

  if (!session) throw new AppError("NOT_FOUND", "Session not found", 404);

  revalidatePath(`/sessions/${sessionId}`);
  return { ok: true };
}
