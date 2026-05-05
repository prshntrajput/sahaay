"use server";

import { z } from "zod";
import { db } from "@/lib/db/client";
import { profiles, therapistProfiles } from "@/lib/db/schema";
import { requireAuth } from "@/lib/auth/guards";
import { ParentOnboardingSchema, TherapistOnboardingSchema } from "@/lib/validation/profiles";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function completeParentOnboarding(raw: unknown) {
  const input = ParentOnboardingSchema.parse(raw);
  const { user } = await requireAuth();

  await db
    .update(profiles)
    .set({
      fullName: input.fullName,
      phone: input.phone,
      preferredLanguage: input.preferredLanguage,
      timezone: input.timezone,
      role: "parent",
      onboardedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(profiles.id, user.id));

  revalidatePath("/");
  return { ok: true };
}

export async function completeTherapistOnboarding(raw: unknown) {
  const input = TherapistOnboardingSchema.parse(raw);
  const { user } = await requireAuth();

  await db
    .update(profiles)
    .set({
      fullName: input.fullName,
      role: "therapist",
      onboardedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(profiles.id, user.id));

  await db.insert(therapistProfiles).values({
    profileId: user.id,
    specializations: input.specializations,
    languages: input.languages,
    yearsExperience: input.yearsExperience,
    hourlyRateInr: input.hourlyRateInr?.toString(),
    bio: input.bio,
    qualifications: input.qualifications,
    verificationStatus: "pending",
  });

  revalidatePath("/");
  return { ok: true };
}
