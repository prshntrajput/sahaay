import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import TherapistTopBar from "@/components/domain/therapist/therapist-top-bar";
import TherapistBottomNav from "@/components/domain/therapist/therapist-bottom-nav";

export default async function TherapistLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireRole(["therapist", "doctor", "special_educator"]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TherapistTopBar profile={profile} />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 pb-24">
        {children}
      </main>
      <TherapistBottomNav />
    </div>
  );
}
