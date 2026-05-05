import Link from "next/link";
import { BadgeCheck } from "lucide-react";

const SPEC_LABELS: Record<string, string> = {
  speech: "Speech Therapy", occupational: "Occupational Therapy",
  aba: "ABA Therapy", behavioral: "Behavioral Therapy",
  sensory: "Sensory Integration", educational: "Special Education",
  physiotherapy: "Physiotherapy", cognitive: "Cognitive Therapy",
  play_therapy: "Play Therapy",
};

interface TherapistCardProps {
  id: string;
  profileId: string;
  fullName: string | null;
  avatarUrl: string | null;
  specializations: string[] | null;
  languages: string[] | null;
  yearsExperience: number | null;
  hourlyRateInr: string | null;
  bio: string | null;
}

export default function TherapistCard({
  id, fullName, avatarUrl, specializations, languages, yearsExperience, hourlyRateInr, bio,
}: TherapistCardProps) {
  const initials = (fullName ?? "T")
    .split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  const specs = specializations ?? [];
  const langs = languages ?? [];

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3 hover:border-primary hover:shadow-sm transition-all group">
      <div className="flex items-start gap-3">
        {avatarUrl ? (
          <img src={avatarUrl} alt={fullName ?? ""} className="w-12 h-12 rounded-full object-cover shrink-0" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
            {initials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-foreground truncate">{fullName}</p>
            <span className="shrink-0 flex items-center gap-0.5 text-[10px] font-medium text-primary">
              <BadgeCheck size={12} aria-hidden="true" />
              Verified
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {yearsExperience ? `${yearsExperience} yr exp` : ""}
            {yearsExperience && hourlyRateInr ? " · " : ""}
            {hourlyRateInr ? `₹${hourlyRateInr}/hr` : ""}
          </p>
        </div>
      </div>

      {bio && (
        <p className="text-xs text-muted-foreground line-clamp-2">{bio}</p>
      )}

      <div className="flex flex-wrap gap-1">
        {specs.slice(0, 3).map((s) => (
          <span key={s} className="text-[10px] font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
            {SPEC_LABELS[s] ?? s}
          </span>
        ))}
        {specs.length > 3 && (
          <span className="text-[10px] font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
            +{specs.length - 3} more
          </span>
        )}
      </div>

      {langs.length > 0 && (
        <p className="text-[10px] text-muted-foreground">
          Speaks: {langs.slice(0, 4).join(", ")}{langs.length > 4 ? ` +${langs.length - 4}` : ""}
        </p>
      )}

      <Link
        href={`/discover/${id}`}
        className="block w-full text-center rounded-full border border-primary text-primary text-xs font-semibold py-2 hover:bg-primary hover:text-primary-foreground transition-all squishy-click"
      >
        View profile & book
      </Link>
    </div>
  );
}
