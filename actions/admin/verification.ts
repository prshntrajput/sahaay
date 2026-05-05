"use server";

import { db } from "@/lib/db/client";
import { therapistProfiles, profiles } from "@/lib/db/schema";
import { requireRole } from "@/lib/auth/guards";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { sendEmail } from "@/lib/email/resend";
import { therapistVerifiedHtml } from "@/lib/email/templates/therapist-verified";
import { credentialRejectedHtml } from "@/lib/email/templates/credential-rejected";
import { createSupabaseAdminClient } from "@/lib/auth/supabase-server";

async function getTherapistContact(
  therapistProfileId: string
): Promise<{ name: string; email: string | null } | null> {
  const [row] = await db
    .select({ name: profiles.fullName, profileId: therapistProfiles.profileId })
    .from(therapistProfiles)
    .innerJoin(profiles, eq(profiles.id, therapistProfiles.profileId))
    .where(eq(therapistProfiles.id, therapistProfileId))
    .limit(1);

  if (!row) return null;

  // admin: bypasses RLS to read auth.users email
  const admin = createSupabaseAdminClient();
  const { data } = await admin.auth.admin.getUserById(row.profileId);
  return { name: row.name ?? "there", email: data?.user?.email ?? null };
}

export async function verifyTherapist(therapistProfileId: string) {
  const { user } = await requireRole(["admin"]);

  const [tp] = await db
    .select({ id: therapistProfiles.id, profileId: therapistProfiles.profileId })
    .from(therapistProfiles)
    .where(eq(therapistProfiles.id, therapistProfileId))
    .limit(1);

  if (!tp) throw new Error("Therapist profile not found");

  await db
    .update(therapistProfiles)
    .set({
      verificationStatus: "verified",
      verifiedAt: new Date(),
      verifiedBy: user.id,
      updatedAt: new Date(),
    })
    .where(eq(therapistProfiles.id, therapistProfileId));

  const therapist = await getTherapistContact(therapistProfileId);
  if (therapist?.email) {
    await sendEmail({
      to: therapist.email,
      subject: "You're verified on Sahaay 🎉",
      html: therapistVerifiedHtml({ therapistName: therapist.name }),
    }).catch(() => {
      // Non-fatal — don't fail the verification if email fails
    });
  }

  revalidatePath("/admin/therapists");
  revalidatePath(`/admin/therapists/${therapistProfileId}`);
  return { ok: true };
}

export async function rejectTherapist(therapistProfileId: string, reason?: string) {
  await requireRole(["admin"]);

  const [tp] = await db
    .select({ id: therapistProfiles.id })
    .from(therapistProfiles)
    .where(eq(therapistProfiles.id, therapistProfileId))
    .limit(1);

  if (!tp) throw new Error("Therapist profile not found");

  await db
    .update(therapistProfiles)
    .set({
      verificationStatus: "rejected",
      updatedAt: new Date(),
    })
    .where(eq(therapistProfiles.id, therapistProfileId));

  const therapist = await getTherapistContact(therapistProfileId);
  if (therapist?.email) {
    await sendEmail({
      to: therapist.email,
      subject: "Update on your Sahaay verification",
      html: credentialRejectedHtml({ therapistName: therapist.name, reason }),
    }).catch(() => {
      // Non-fatal
    });
  }

  revalidatePath("/admin/therapists");
  revalidatePath(`/admin/therapists/${therapistProfileId}`);
  return { ok: true, reason };
}
