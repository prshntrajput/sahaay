import { db } from "../client";
import { notifications } from "../schema";
import { eq, and, isNull, desc } from "drizzle-orm";

export async function getNotificationsForUser(recipientId: string, limit = 30) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.recipientId, recipientId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function getUnreadCount(recipientId: string): Promise<number> {
  const rows = await db
    .select({ id: notifications.id })
    .from(notifications)
    .where(
      and(
        eq(notifications.recipientId, recipientId),
        isNull(notifications.readAt)
      )
    );
  return rows.length;
}
