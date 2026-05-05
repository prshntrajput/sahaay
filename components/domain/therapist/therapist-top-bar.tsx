import Link from "next/link";
import type { Profile } from "@/lib/db/schema";

interface TherapistTopBarProps {
  profile: Pick<Profile, "fullName" | "avatarUrl">;
}

export default function TherapistTopBar({ profile }: TherapistTopBarProps) {
  const initials = (profile.fullName ?? "T")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 bg-card border-b border-border shadow-sm">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-primary font-bold text-lg">Sahaay</span>
          <span className="text-xs text-muted-foreground bg-secondary/10 text-secondary px-2 py-0.5 rounded-full font-medium">
            Therapist
          </span>
        </div>

        <Link
          href="/therapist/profile"
          className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs hover:bg-primary/20 transition-colors"
          aria-label="My profile"
        >
          {profile.avatarUrl ? (
            <img src={profile.avatarUrl} alt={profile.fullName ?? ""} className="w-8 h-8 rounded-full object-cover" />
          ) : (
            initials
          )}
        </Link>
      </div>
    </header>
  );
}
