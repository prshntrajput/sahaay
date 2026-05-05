import { requireRole } from "@/lib/auth/guards";
import { getTherapistByProfileId } from "@/lib/db/queries/therapists";
import ProfileForm from "./profile-form";

export default async function TherapistProfilePage() {
  const { user } = await requireRole(["therapist", "doctor", "special_educator"]);
  const tp = await getTherapistByProfileId(user.id);

  if (!tp) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        Profile not found. Please complete onboarding.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">My profile</h1>
        <p className="text-sm text-muted-foreground">Visible to parents after verification</p>
      </div>
      <ProfileForm initial={{
        fullName: tp.fullName ?? "",
        bio: tp.bio ?? "",
        specializations: (tp.specializations as string[]) ?? [],
        languages: (tp.languages as string[]) ?? [],
        yearsExperience: tp.yearsExperience ?? 0,
        hourlyRateInr: tp.hourlyRateInr as string | null,
        verificationStatus: tp.verificationStatus,
      }} />
    </div>
  );
}
