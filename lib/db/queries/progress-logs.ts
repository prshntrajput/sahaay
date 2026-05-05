import { db } from "../client";
import { progressLogs, goals, milestones } from "../schema";
import { eq, and, desc, lt, isNull, gte } from "drizzle-orm";

const PAGE_SIZE = 20;

export async function getLogsForChild(
  childId: string,
  cursor?: string
) {
  return db
    .select()
    .from(progressLogs)
    .where(
      and(
        eq(progressLogs.childId, childId),
        isNull(progressLogs.deletedAt),
        cursor ? lt(progressLogs.createdAt, new Date(cursor)) : undefined
      )
    )
    .orderBy(desc(progressLogs.createdAt))
    .limit(PAGE_SIZE);
}

export async function getRecentLogs(childId: string, days = 90) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  return db
    .select()
    .from(progressLogs)
    .where(
      and(
        eq(progressLogs.childId, childId),
        isNull(progressLogs.deletedAt),
        gte(progressLogs.createdAt, since)
      )
    )
    .orderBy(desc(progressLogs.createdAt));
}

export async function getGoalsForChild(childId: string) {
  return db
    .select()
    .from(goals)
    .where(eq(goals.childId, childId))
    .orderBy(desc(goals.createdAt));
}
