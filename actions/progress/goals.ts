"use server";

import { db } from "@/lib/db/client";
import { goals, milestones, milestoneEvents } from "@/lib/db/schema";
import { requireRole } from "@/lib/auth/guards";
import { CreateGoalSchema } from "@/lib/validation/progress";
import { getAccessibleChildIds } from "@/lib/db/queries/children";
import { AppError } from "@/lib/utils/errors";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const UpdateGoalSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().max(1000).optional(),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(["active", "achieved", "paused", "archived"]).optional(),
});

export async function createGoal(raw: unknown) {
  const input = CreateGoalSchema.parse(raw);
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator"]);

  const accessibleIds = await getAccessibleChildIds(user.id);
  if (!accessibleIds.includes(input.childId)) {
    throw new AppError("FORBIDDEN", "Access denied", 403);
  }

  const [goal] = await db
    .insert(goals)
    .values({
      childId: input.childId,
      category: input.category,
      title: input.title,
      description: input.description,
      targetDate: input.targetDate,
      createdBy: user.id,
      status: "active",
    })
    .returning();

  revalidatePath(`/children/${input.childId}/goals`);
  return { ok: true, data: goal };
}

export async function updateGoal(goalId: string, raw: unknown) {
  const input = UpdateGoalSchema.parse(raw);
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator"]);

  const [goal] = await db
    .select({ childId: goals.childId })
    .from(goals)
    .where(eq(goals.id, goalId))
    .limit(1);
  if (!goal) throw new AppError("NOT_FOUND", "Goal not found", 404);

  const accessible = await getAccessibleChildIds(user.id);
  if (!accessible.includes(goal.childId)) throw new AppError("FORBIDDEN", "Access denied", 403);

  await db
    .update(goals)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(goals.id, goalId));

  revalidatePath(`/children/${goal.childId}/goals`);
  return { ok: true };
}

export async function createMilestone(goalId: string, title: string, targetValue?: number, unit?: string) {
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator"]);

  const [goal] = await db
    .select({ childId: goals.childId })
    .from(goals)
    .where(eq(goals.id, goalId))
    .limit(1);
  if (!goal) throw new AppError("NOT_FOUND", "Goal not found", 404);

  const accessible = await getAccessibleChildIds(user.id);
  if (!accessible.includes(goal.childId)) throw new AppError("FORBIDDEN", "Access denied", 403);

  const [milestone] = await db
    .insert(milestones)
    .values({ goalId, title, targetValue: targetValue?.toString(), unit })
    .returning();

  revalidatePath(`/children/${goal.childId}/goals`);
  return { ok: true, data: milestone };
}

export async function achieveMilestone(milestoneId: string) {
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator"]);

  const [ms] = await db
    .select({ goalId: milestones.goalId })
    .from(milestones)
    .where(eq(milestones.id, milestoneId))
    .limit(1);
  if (!ms) throw new AppError("NOT_FOUND", "Milestone not found", 404);

  const [goal] = await db
    .select({ childId: goals.childId })
    .from(goals)
    .where(eq(goals.id, ms.goalId))
    .limit(1);

  await db
    .update(milestones)
    .set({ achievedAt: new Date() })
    .where(eq(milestones.id, milestoneId));

  await db.insert(milestoneEvents).values({
    milestoneId,
    eventType: "achieved",
    notedBy: user.id,
  });

  if (goal) revalidatePath(`/children/${goal.childId}/goals`);
  return { ok: true };
}
