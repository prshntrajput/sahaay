"use server";

import { db } from "@/lib/db/client";
import { notifications, pushSubscriptions } from "@/lib/db/schema";
import { requireRole } from "@/lib/auth/guards";
import { AppError } from "@/lib/utils/errors";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function markNotificationRead(notificationId: string) {
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator", "admin"]);

  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.recipientId, user.id)
      )
    );

  revalidatePath("/notifications");
  return { ok: true };
}

export async function markAllRead() {
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator", "admin"]);

  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(eq(notifications.recipientId, user.id));

  revalidatePath("/notifications");
  return { ok: true };
}

const PushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  p256dh: z.string(),
  auth: z.string(),
});

export async function subscribeToPush(raw: unknown) {
  const input = PushSubscriptionSchema.parse(raw);
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator"]);

  await db
    .insert(pushSubscriptions)
    .values({
      profileId: user.id,
      endpoint: input.endpoint,
      p256dh: input.p256dh,
      auth: input.auth,
    })
    .onConflictDoNothing();

  return { ok: true };
}
