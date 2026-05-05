import Link from "next/link";
import { requireRole } from "@/lib/auth/guards";
import { getPendingTherapists } from "@/lib/db/queries/therapists";
import { CheckCircle2, ChevronRight } from "lucide-react";

const SPEC_LABELS: Record<string, string> = {
  speech: "Speech", occupational: "OT", aba: "ABA", behavioral: "Behavioral",
  sensory: "Sensory", educational: "Special Ed", physiotherapy: "Physio",
  cognitive: "Cognitive", play_therapy: "Play",
};

export default async function AdminTherapistsPage() {
  await requireRole(["admin"]);
  const pending = await getPendingTherapists();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Therapist verification</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {pending.length} pending {pending.length === 1 ? "application" : "applications"}
          </p>
        </div>
      </div>

      {pending.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-10 text-center">
          <CheckCircle2 size={40} className="text-muted-foreground mb-3 mx-auto" aria-hidden="true" />
          <p className="text-sm font-medium text-muted-foreground">All caught up — no pending applications.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map((t) => {
            const specs = (t.specializations as string[]) ?? [];
            const initials = (t.fullName ?? "T")
              .split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
            const appliedAt = new Date(t.createdAt).toLocaleDateString("en-IN", {
              day: "numeric", month: "short", year: "numeric",
            });

            return (
              <Link
                key={t.id}
                href={`/admin/therapists/${t.id}`}
                className="flex items-center gap-4 bg-card border border-border rounded-xl p-4 hover:border-primary hover:shadow-sm transition-all group"
              >
                {t.avatarUrl ? (
                  <img src={t.avatarUrl} alt={t.fullName ?? ""} className="w-12 h-12 rounded-full object-cover shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                    {initials}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{t.fullName}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.yearsExperience} yr exp · Applied {appliedAt}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {specs.slice(0, 3).map((s) => (
                      <span key={s} className="text-[10px] font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                        {SPEC_LABELS[s] ?? s}
                      </span>
                    ))}
                    {specs.length > 3 && (
                      <span className="text-[10px] font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                        +{specs.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-2 py-1 rounded-full">
                    Pending
                  </span>
                  <ChevronRight size={18} className="text-muted-foreground group-hover:text-primary transition-colors" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
