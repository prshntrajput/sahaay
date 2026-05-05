import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface ChildCardProps {
  id: string;
  fullName: string;
  dateOfBirth: string | Date;
  primaryConditions?: string[] | null;
  avatarUrl?: string | null;
}

export default function ChildCard({ id, fullName, dateOfBirth, primaryConditions, avatarUrl }: ChildCardProps) {
  const ageMs = Date.now() - new Date(dateOfBirth).getTime();
  const ageYears = Math.floor(ageMs / (365.25 * 24 * 60 * 60 * 1000));
  const initials = fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <Link
      href={`/children/${id}`}
      className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:border-primary hover:shadow-sm transition-all squishy-click group"
    >
      {avatarUrl ? (
        <img src={avatarUrl} alt={fullName} className="w-12 h-12 rounded-full object-cover shrink-0" />
      ) : (
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
          {initials}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-card-foreground truncate">{fullName}</p>
        <p className="text-xs text-muted-foreground">
          {ageYears} yr{ageYears !== 1 ? "s" : ""}
          {primaryConditions && primaryConditions.length > 0
            ? ` · ${primaryConditions.slice(0, 2).join(", ")}`
            : ""}
        </p>
      </div>

      <ChevronRight size={18} className="text-muted-foreground group-hover:text-primary transition-colors" aria-hidden="true" />
    </Link>
  );
}
