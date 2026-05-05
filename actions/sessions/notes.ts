"use server";

import { db } from "@/lib/db/client";
import { sessionNotes } from "@/lib/db/schema";
import { requireRole } from "@/lib/auth/guards";
import { SoapNoteSchema } from "@/lib/validation/sessions";
import { getSessionById } from "@/lib/db/queries/sessions";
import { AppError } from "@/lib/utils/errors";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function createSessionNote(raw: unknown) {
  const input = SoapNoteSchema.parse(raw);
  const { user } = await requireRole(["therapist", "doctor", "special_educator"]);

  const session = await getSessionById(input.sessionId);
  if (!session) throw new AppError("NOT_FOUND", "Session not found", 404);
  if (session.therapistId !== user.id) throw new AppError("FORBIDDEN", "Access denied", 403);

  const [note] = await db
    .insert(sessionNotes)
    .values({
      sessionId: input.sessionId,
      therapistId: user.id,
      subjective: input.subjective,
      objective: input.objective,
      assessment: input.assessment,
      plan: input.plan,
      goalsAddressed: input.goalsAddressed,
      nextSteps: input.nextSteps,
      homework: input.homework,
      isSharedWithParent: input.isSharedWithParent,
      sharedAt: input.isSharedWithParent ? new Date() : null,
    })
    .returning();

  revalidatePath(`/therapist/sessions/${input.sessionId}`);
  return { ok: true, data: note };
}

export async function shareNoteWithParent(noteId: string) {
  const { user } = await requireRole(["therapist", "doctor", "special_educator"]);

  const [note] = await db
    .update(sessionNotes)
    .set({ isSharedWithParent: true, sharedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(sessionNotes.id, noteId), eq(sessionNotes.therapistId, user.id)))
    .returning();

  if (!note) throw new AppError("NOT_FOUND", "Note not found", 404);

  revalidatePath(`/sessions/${note.sessionId}`);
  return { ok: true };
}
