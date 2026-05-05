import { requireRole } from "@/lib/auth/guards";
import { getTherapistById } from "@/lib/db/queries/therapists";
import { ArrowLeft } from "lucide-react";
import VerificationActions from "./verification-actions";

const SPEC_LABELS: Record<string, string> = {
  speech: "Speech Therapy", occupational: "Occupational Therapy",
  aba: "ABA Therapy", behavioral: "Behavioral Therapy",
  sensory: "Sensory Integration", educational: "Special Education",
  physiotherapy: "Physiotherapy", cognitive: "Cognitive Therapy",
  play_therapy: "Play Therapy",
};

export default async function AdminTherapistDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(["admin"]);
  const { id } = await params;
  const tp = await getTherapistById(id);

  if (!tp) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        Therapist not found.
      </div>
    );
  }

  const specs = (tp.specializations as string[]) ?? [];
  const langs = (tp.languages as string[]) ?? [];
  const qualifications = (tp.qualifications ?? {}) as Record<string, unknown>;

  const statusColors: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    verified: "bg-green-100 text-green-800",
    rejected: "bg-destructive/10 text-destructive",
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <a href="/admin/therapists" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={20} aria-hidden="true" />
        </a>
        <h1 className="text-xl font-semibold text-foreground">Review application</h1>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-4">
          {tp.avatarUrl ? (
            <img src={tp.avatarUrl} alt={tp.fullName ?? ""} className="w-16 h-16 rounded-full object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
              {(tp.fullName ?? "T").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-base font-semibold text-foreground">{tp.fullName}</p>
            <p className="text-sm text-muted-foreground">{tp.yearsExperience} years experience</p>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mt-1 inline-block ${statusColors[tp.verificationStatus] ?? statusColors.pending}`}>
              {tp.verificationStatus}
            </span>
          </div>
        </div>

        {tp.bio && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Bio</p>
            <p className="text-sm text-foreground">{tp.bio}</p>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Specializations</p>
          <div className="flex flex-wrap gap-1.5">
            {specs.map((s) => (
              <span key={s} className="text-xs font-medium bg-primary/10 text-primary px-2.5 py-1 rounded-full">
                {SPEC_LABELS[s] ?? s}
              </span>
            ))}
          </div>
        </div>

        {langs.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Languages</p>
            <p className="text-sm text-foreground">{langs.join(", ")}</p>
          </div>
        )}

        {tp.hourlyRateInr && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Rate</p>
            <p className="text-sm text-foreground">₹{tp.hourlyRateInr}/hr</p>
          </div>
        )}

        {Object.keys(qualifications).length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Qualifications</p>
            <pre className="text-xs text-foreground bg-muted rounded-lg p-3 overflow-auto">
              {JSON.stringify(qualifications, null, 2)}
            </pre>
          </div>
        )}
      </div>

      <VerificationActions therapistId={tp.id} currentStatus={tp.verificationStatus} />
    </div>
  );
}
