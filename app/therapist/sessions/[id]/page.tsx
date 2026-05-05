import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Video, CheckCircle2 } from "lucide-react";
import { requireRole } from "@/lib/auth/guards";
import { getSessionById } from "@/lib/db/queries/sessions";
import { db } from "@/lib/db/client";
import { profiles, children, sessionNotes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import SoapForm from "@/components/domain/sessions/soap-form";

const STATUS_LABELS: Record<string, string> = {
  requested: "Requested",
  confirmed: "Confirmed",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No show",
};

const STATUS_COLORS: Record<string, string> = {
  requested: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  in_progress: "bg-green-100 text-green-800",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-destructive/10 text-destructive",
  no_show: "bg-destructive/10 text-destructive",
};

const TYPE_LABELS: Record<string, string> = {
  consultation: "Consultation",
  therapy: "Therapy",
  assessment: "Assessment",
  parent_coaching: "Parent coaching",
};

export default async function TherapistSessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await requireRole(["therapist", "doctor", "special_educator"]);

  const session = await getSessionById(id);
  if (!session || session.therapistId !== user.id) notFound();

  const [parentProfile, child, existingNote] = await Promise.all([
    db
      .select({ fullName: profiles.fullName })
      .from(profiles)
      .where(eq(profiles.id, session.parentId))
      .limit(1)
      .then((r) => r[0] ?? null),
    db
      .select({ fullName: children.fullName })
      .from(children)
      .where(eq(children.id, session.childId))
      .limit(1)
      .then((r) => r[0] ?? null),
    db
      .select()
      .from(sessionNotes)
      .where(
        and(
          eq(sessionNotes.sessionId, session.id),
          eq(sessionNotes.therapistId, user.id)
        )
      )
      .limit(1)
      .then((r) => r[0] ?? null),
  ]);

  const scheduledAt = new Date(session.scheduledAt);
  const now = new Date();
  const minutesUntil = (scheduledAt.getTime() - now.getTime()) / 60_000;
  const isJoinable =
    session.status === "in_progress" ||
    (session.status === "confirmed" && minutesUntil <= 15 && minutesUntil >= -60);

  const dateStr = scheduledAt.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeStr = scheduledAt.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/therapist/schedule"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Session detail</h1>
          <p className="text-sm text-muted-foreground">{child?.fullName ?? "Unknown child"}</p>
        </div>
      </div>

      {/* Session info card */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">{child?.fullName ?? "—"}</p>
            <p className="text-xs text-muted-foreground">Parent: {parentProfile?.fullName ?? "—"}</p>
          </div>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[session.status] ?? "bg-muted text-muted-foreground"}`}
          >
            {STATUS_LABELS[session.status] ?? session.status}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1 border-t border-border">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">Date</p>
            <p className="text-sm font-medium text-foreground">{dateStr}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">Time</p>
            <p className="text-sm font-medium text-foreground">{timeStr}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">Duration</p>
            <p className="text-sm font-medium text-foreground">{session.durationMinutes} min</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">Type</p>
            <p className="text-sm font-medium text-foreground">{TYPE_LABELS[session.sessionType] ?? session.sessionType}</p>
          </div>
        </div>

        {isJoinable && session.videoRoomUrl && (
          <a
            href={session.videoRoomUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all squishy-click"
          >
            <Video size={14} aria-hidden="true" />
            Join session
          </a>
        )}
      </div>

      {/* Session notes */}
      <div className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">Session notes</h2>
          <p className="text-xs text-muted-foreground">SOAP format — visible only to care team unless shared</p>
        </div>

        {existingNote ? (
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm text-green-700">
              <CheckCircle2 size={16} aria-hidden="true" />
              Notes saved
              {existingNote.isSharedWithParent && (
                <span className="ml-auto text-xs text-muted-foreground">Shared with parent</span>
              )}
            </div>

            {(
              [
                { label: "S — Subjective", value: existingNote.subjective },
                { label: "O — Objective", value: existingNote.objective },
                { label: "A — Assessment", value: existingNote.assessment },
                { label: "P — Plan", value: existingNote.plan },
                { label: "Next steps (for parent)", value: existingNote.nextSteps },
              ] as { label: string; value: string | null }[]
            )
              .filter((f) => f.value)
              .map(({ label, value }) => (
                <div key={label} className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
                  <p className="text-sm text-foreground whitespace-pre-wrap">{value}</p>
                </div>
              ))}
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl p-5">
            <SoapForm sessionId={session.id} />
          </div>
        )}
      </div>
    </div>
  );
}
