import { requireRole } from "@/lib/auth/guards";
import { getUpcomingSessionsForParent, getSessionsForChild } from "@/lib/db/queries/sessions";
import { getChildrenForParent } from "@/lib/db/queries/children";
import { db } from "@/lib/db/client";
import { sessions, profiles } from "@/lib/db/schema";
import { therapistProfiles } from "@/lib/db/schema";
import { eq, and, desc, lt } from "drizzle-orm";
import SessionCard from "@/components/domain/sessions/session-card";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function SessionsPage() {
  const { user } = await requireRole(["parent"]);

  const [allSessions, children] = await Promise.all([
    db
      .select({
        id: sessions.id,
        scheduledAt: sessions.scheduledAt,
        durationMinutes: sessions.durationMinutes,
        status: sessions.status,
        sessionType: sessions.sessionType,
        videoRoomUrl: sessions.videoRoomUrl,
        therapistName: profiles.fullName,
        therapistAvatar: profiles.avatarUrl,
      })
      .from(sessions)
      .leftJoin(profiles, eq(sessions.therapistId, profiles.id))
      .where(eq(sessions.parentId, user.id))
      .orderBy(desc(sessions.scheduledAt))
      .limit(50),
    getChildrenForParent(user.id),
  ]);

  const upcoming = allSessions.filter((s) =>
    ["requested", "confirmed", "in_progress"].includes(s.status)
  );
  const past = allSessions.filter((s) =>
    ["completed", "cancelled", "no_show"].includes(s.status)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Sessions</h1>
          <p className="text-sm text-muted-foreground">Upcoming and past therapy sessions</p>
        </div>
        {children.length > 0 && (
          <Link
            href="/discover"
            className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-all squishy-click"
          >
            <Plus size={14} aria-hidden="true" />
            Book
          </Link>
        )}
      </div>

      {/* Upcoming */}
      <section>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Upcoming ({upcoming.length})
        </h2>
        {upcoming.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-6 text-center">
            <p className="text-sm text-muted-foreground mb-3">No upcoming sessions.</p>
            <Link
              href="/discover"
              className="text-sm font-medium text-primary hover:underline"
            >
              Find a therapist →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((s) => (
              <SessionCard
                key={s.id}
                {...s}
                href={`/sessions/${s.id}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Past */}
      {past.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Past ({past.length})
          </h2>
          <div className="space-y-3">
            {past.slice(0, 10).map((s) => (
              <SessionCard
                key={s.id}
                {...s}
                href={`/sessions/${s.id}`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
