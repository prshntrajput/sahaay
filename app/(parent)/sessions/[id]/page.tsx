import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { getSessionById } from "@/lib/db/queries/sessions";
import { db } from "@/lib/db/client";
import { profiles, children, sessionNotes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import Link from "next/link";
import CancelSessionButton from "./cancel-button";
import { ArrowLeft, Video } from "lucide-react";

const STATUS_META: Record<string, { label: string; color: string }> = {
  requested:   { label: "Pending confirmation", color: "bg-amber-100 text-amber-800" },
  confirmed:   { label: "Confirmed",            color: "bg-primary/10 text-primary" },
  in_progress: { label: "In progress",          color: "bg-secondary/10 text-secondary" },
  completed:   { label: "Completed",            color: "bg-muted text-muted-foreground" },
  cancelled:   { label: "Cancelled",            color: "bg-destructive/10 text-destructive" },
  no_show:     { label: "No show",              color: "bg-muted text-muted-foreground" },
};

const TYPE_LABELS: Record<string, string> = {
  consultation: "Consultation", therapy: "Therapy",
  assessment: "Assessment", parent_coaching: "Parent coaching",
};

export default async function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireRole(["parent"]);

  const session = await getSessionById(id);
  if (!session || session.parentId !== user.id) notFound();

  const [therapistProfile, child, notes] = await Promise.all([
    db.select({ fullName: profiles.fullName, avatarUrl: profiles.avatarUrl })
      .from(profiles)
      .where(eq(profiles.id, session.therapistId))
      .limit(1)
      .then((r) => r[0] ?? null),
    db.select({ fullName: children.fullName })
      .from(children)
      .where(eq(children.id, session.childId))
      .limit(1)
      .then((r) => r[0] ?? null),
    db.select()
      .from(sessionNotes)
      .where(eq(sessionNotes.sessionId, id))
      .then((r) => r.filter((n) => n.isSharedWithParent)),
  ]);

  const dt = new Date(session.scheduledAt);
  const meta = STATUS_META[session.status] ?? STATUS_META.confirmed;
  const isLive = session.status === "in_progress";
  const canJoin = (isLive || (session.status === "confirmed" && dt.getTime() - Date.now() < 15 * 60_000))
    && !!session.videoRoomUrl;
  const canCancel = ["requested", "confirmed"].includes(session.status);

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/sessions" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <h1 className="text-xl font-semibold text-foreground">Session details</h1>
      </div>

      {/* Main card */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${meta.color}`}>
            {meta.label}
          </span>
          <span className="text-xs text-muted-foreground">
            {dt.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-muted-foreground font-medium">Time</p>
            <p className="font-semibold text-foreground">
              {dt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Duration</p>
            <p className="font-semibold text-foreground">{session.durationMinutes} min</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Type</p>
            <p className="font-semibold text-foreground capitalize">
              {TYPE_LABELS[session.sessionType] ?? session.sessionType}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Child</p>
            <p className="font-semibold text-foreground">{child?.fullName ?? "—"}</p>
          </div>
        </div>

        {therapistProfile && (
          <div className="flex items-center gap-3 pt-2 border-t border-border">
            {therapistProfile.avatarUrl ? (
              <img src={therapistProfile.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                {(therapistProfile.fullName ?? "T").split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground">Therapist</p>
              <p className="text-sm font-semibold text-foreground">{therapistProfile.fullName}</p>
            </div>
          </div>
        )}
      </div>

      {/* Join button */}
      {canJoin && session.videoRoomUrl && (
        <a
          href={session.videoRoomUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full rounded-full bg-secondary px-4 py-3 text-sm font-semibold text-secondary-foreground hover:bg-secondary/90 transition-all squishy-click"
        >
          <Video size={18} aria-hidden="true" />
          Join session
        </a>
      )}

      {/* Cancel */}
      {canCancel && (
        <CancelSessionButton sessionId={session.id} />
      )}

      {/* Shared notes */}
      {notes.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-foreground mb-3">Session notes</h2>
          {notes.map((note) => (
            <div key={note.id} className="bg-card border border-border rounded-xl p-4 space-y-3">
              {note.subjective && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">What happened</p>
                  <p className="text-sm text-foreground mt-1">{note.subjective}</p>
                </div>
              )}
              {note.plan && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Plan</p>
                  <p className="text-sm text-foreground mt-1">{note.plan}</p>
                </div>
              )}
              {note.nextSteps && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Next steps</p>
                  <p className="text-sm text-foreground mt-1">{note.nextSteps}</p>
                </div>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
