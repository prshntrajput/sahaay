"use server";

import { db } from "@/lib/db/client";
import { progressLogs } from "@/lib/db/schema";
import { requireRole } from "@/lib/auth/guards";
import { CreateProgressLogSchema } from "@/lib/validation/progress";
import { getAccessibleChildIds } from "@/lib/db/queries/children";
import { AppError } from "@/lib/utils/errors";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function createProgressLog(raw: unknown) {
  const input = CreateProgressLogSchema.parse(raw);
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator"]);

  const accessibleIds = await getAccessibleChildIds(user.id);
  if (!accessibleIds.includes(input.childId)) {
    throw new AppError("FORBIDDEN", "Access denied", 403);
  }

  const [log] = await db
    .insert(progressLogs)
    .values({
      childId: input.childId,
      authorId: user.id,
      logDate: input.logDate,
      category: input.category,
      notes: input.notes,
      mood: input.mood,
      behaviors: input.behaviors,
      triggers: input.triggers,
      interventionsTried: input.interventionsTried,
    })
    .returning();

  // Embedding generation is triggered async via Supabase Postgres trigger → Edge Function

  revalidatePath(`/children/${input.childId}/logs`);
  return { ok: true, data: log };
}
