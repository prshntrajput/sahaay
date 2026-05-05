import { db } from "../client";
import { sessions, profiles, children } from "../schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export async function getSessionsForChild(childId: string) {
  return db
    .select()
    .from(sessions)
    .where(eq(sessions.childId, childId))
    .orderBy(desc(sessions.scheduledAt));
}

export async function getUpcomingSessionsForParent(parentId: string) {
  return db
    .select()
    .from(sessions)
    .where(
      and(
        eq(sessions.parentId, parentId),
        gte(sessions.scheduledAt, new Date())
      )
    )
    .orderBy(sessions.scheduledAt);
}

export async function getSessionsForTherapist(therapistId: string) {
  return db
    .select()
    .from(sessions)
    .where(eq(sessions.therapistId, therapistId))
    .orderBy(desc(sessions.scheduledAt));
}

export async function getSessionById(sessionId: string) {
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1);

  return session ?? null;
}

export async function checkSlotConflict(
  therapistId: string,
  startAt: Date,
  durationMinutes: number
): Promise<boolean> {
  const endAt = new Date(startAt.getTime() + durationMinutes * 60_000);

  const conflicts = await db
    .select({ id: sessions.id })
    .from(sessions)
    .where(
      and(
        eq(sessions.therapistId, therapistId),
        gte(sessions.scheduledAt, startAt),
        lte(sessions.scheduledAt, endAt)
      )
    )
    .limit(1);

  return conflicts.length > 0;
}
