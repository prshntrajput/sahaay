import { requireRole } from "@/lib/auth/guards";
import { getTherapistByProfileId } from "@/lib/db/queries/therapists";
import { db } from "@/lib/db/client";
import { sessions, children, profiles } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import Link from "next/link";
import { Users } from "lucide-react";

export default async function TherapistClientsPage() {
  const { user } = await requireRole(["therapist", "doctor", "special_educator"]);
  const tp = await getTherapistByProfileId(user.id);

  if (!tp) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        Profile not found. Please complete onboarding.
      </div>
    );
  }

  // Get unique children this therapist has had sessions with
  const recentSessions = await db
    .select({
      childId: sessions.childId,
      childName: children.fullName,
      parentName: profiles.fullName,
      lastSessionAt: sessions.scheduledAt,
      status: sessions.status,
    })
    .from(sessions)
    .innerJoin(children, eq(sessions.childId, children.id))
    .innerJoin(profiles, eq(sessions.parentId, profiles.id))
    .where(eq(sessions.therapistId, user.id))
    .orderBy(desc(sessions.scheduledAt))
    .limit(100);

  // Deduplicate by childId, keep most recent
  const seen = new Set<string>();
  const clients: typeof recentSessions = [];
  for (const s of recentSessions) {
    if (!seen.has(s.childId)) {
      seen.add(s.childId);
      clients.push(s);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">My clients</h1>
        <p className="text-sm text-muted-foreground">{clients.length} active client{clients.length !== 1 ? "s" : ""}</p>
      </div>

      {clients.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <Users size={40} className="text-muted-foreground mb-3 mx-auto" aria-hidden="true" />
          <p className="text-sm font-medium text-muted-foreground">No clients yet.</p>
          <p className="text-xs text-muted-foreground mt-1">Clients will appear here once you have confirmed sessions.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {clients.map((c) => {
            const initials = (c.childName ?? "?")
              .split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
            const lastSeen = new Date(c.lastSessionAt).toLocaleDateString("en-IN", {
              day: "numeric", month: "short",
            });

            return (
              <div
                key={c.childId}
                className="flex items-center gap-4 bg-card border border-border rounded-xl p-4 hover:border-primary hover:shadow-sm transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{c.childName}</p>
                  <p className="text-xs text-muted-foreground">
                    Parent: {c.parentName} · Last session: {lastSeen}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
