import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Get Started — Sahaay" };

export default async function OnboardingPage() {
  const { user, profile } = await getCurrentUser();

  if (!user) redirect("/sign-in");
  if (profile?.onboardedAt) redirect("/");

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg bg-card rounded-2xl shadow-md border border-border p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-card-foreground mb-1">Who are you?</h1>
          <p className="text-sm text-muted-foreground">Help us set up your account.</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a
            href="/onboarding/parent"
            className="flex flex-col gap-2 rounded-xl border border-border p-5 hover:border-primary hover:bg-muted transition-colors"
          >
            <span className="text-2xl" role="img" aria-label="family">👨‍👩‍👦</span>
            <span className="font-medium text-card-foreground">Parent / Caregiver</span>
            <span className="text-xs text-muted-foreground">
              Track your child&apos;s progress and connect with their care team.
            </span>
          </a>

          <a
            href="/onboarding/therapist"
            className="flex flex-col gap-2 rounded-xl border border-border p-5 hover:border-primary hover:bg-muted transition-colors"
          >
            <span className="text-2xl" role="img" aria-label="therapist">🩺</span>
            <span className="font-medium text-card-foreground">Therapist / Doctor</span>
            <span className="text-xs text-muted-foreground">
              Manage sessions, write notes, and support families.
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
