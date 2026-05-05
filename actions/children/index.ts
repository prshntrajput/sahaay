"use server";

import { db } from "@/lib/db/client";
import { children, childCaregivers, consents } from "@/lib/db/schema";
import { requireRole } from "@/lib/auth/guards";
import { CreateChildSchema, UpdateChildSchema } from "@/lib/validation/children";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

export async function createChild(raw: unknown) {
  const input = CreateChildSchema.parse(raw);
  const { user } = await requireRole(["parent"]);

  const [child] = await db
    .insert(children)
    .values({
      parentId: user.id,
      fullName: input.fullName,
      dateOfBirth: input.dateOfBirth,
      gender: input.gender,
      primaryConditions: input.primaryConditions,
      secondaryConditions: input.secondaryConditions,
      diagnosisNotes: input.diagnosisNotes,
      schoolInfo: input.schoolInfo,
      consentVersion: 1,
    })
    .returning();

  // Record consent at child creation
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for") ?? "unknown";

  await db.insert(consents).values({
    profileId: user.id,
    childId: child.id,
    consentType: "child_data_collection",
    version: "1.0",
    ipAddress: ip,
  });

  revalidatePath("/children");
  return { ok: true, data: child };
}

export async function updateChild(childId: string, raw: unknown) {
  const input = UpdateChildSchema.parse(raw);
  const { user } = await requireRole(["parent"]);

  const [updated] = await db
    .update(children)
    .set({ ...input, updatedAt: new Date() })
    .where(and(eq(children.id, childId), eq(children.parentId, user.id)))
    .returning();

  if (!updated) {
    const { Errors } = await import("@/lib/utils/errors");
    throw Errors.NOT_FOUND("Child");
  }

  revalidatePath(`/children/${childId}`);
  return { ok: true, data: updated };
}
