"use server";

import { db } from "@/lib/db/client";
import { therapistProfiles, therapistAvailability } from "@/lib/db/schema";
import { profiles } from "@/lib/db/schema";
import { requireRole } from "@/lib/auth/guards";
import {
  UpdateTherapistProfileSchema,
  SetAvailabilitySchema,
} from "@/lib/validation/therapist";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function updateTherapistProfile(raw: unknown) {
  const input = UpdateTherapistProfileSchema.parse(raw);
  const { user } = await requireRole(["therapist", "doctor", "special_educator"]);

  if (input.fullName !== undefined) {
    await db
      .update(profiles)
      .set({ fullName: input.fullName, updatedAt: new Date() })
      .where(eq(profiles.id, user.id));
  }

  const therapistFields: Record<string, unknown> = { updatedAt: new Date() };
  if (input.bio !== undefined) therapistFields.bio = input.bio;
  if (input.specializations !== undefined) therapistFields.specializations = input.specializations;
  if (input.languages !== undefined) therapistFields.languages = input.languages;
  if (input.yearsExperience !== undefined) therapistFields.yearsExperience = input.yearsExperience;
  if (input.hourlyRateInr !== undefined)
    therapistFields.hourlyRateInr = input.hourlyRateInr?.toString() ?? null;
  if (input.qualifications !== undefined) therapistFields.qualifications = input.qualifications;

  await db
    .update(therapistProfiles)
    .set(therapistFields)
    .where(eq(therapistProfiles.profileId, user.id));

  revalidatePath("/therapist/profile");
  return { ok: true };
}

export async function setAvailability(raw: unknown) {
  const input = SetAvailabilitySchema.parse(raw);
  const { user } = await requireRole(["therapist", "doctor", "special_educator"]);

  const [tp] = await db
    .select({ id: therapistProfiles.id })
    .from(therapistProfiles)
    .where(eq(therapistProfiles.profileId, user.id))
    .limit(1);

  if (!tp) throw new Error("Therapist profile not found");

  // Replace all recurring slots for this therapist
  await db
    .delete(therapistAvailability)
    .where(eq(therapistAvailability.therapistId, tp.id));

  if (input.slots.length > 0) {
    await db.insert(therapistAvailability).values(
      input.slots.map((slot) => ({
        therapistId: tp.id,
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
        recurring: slot.recurring,
        validFrom: slot.validFrom ?? null,
        validTo: slot.validTo ?? null,
      }))
    );
  }

  revalidatePath("/therapist/schedule");
  return { ok: true };
}
