import { requireRole } from "@/lib/auth/guards";
import { getTherapistByProfileId, getTherapistAvailability } from "@/lib/db/queries/therapists";
import { db } from "@/lib/db/client";
import { sessions } from "@/lib/db/schema";
import { profiles } from "@/lib/db/schema";
import { therapistProfiles } from "@/lib/db/schema";
import { eq, and, gte, lte, or } from "drizzle-orm";
import AvailabilityCalendar from "@/components/domain/therapist/availability-calendar";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  requested:   { label: "Requested",   color: "bg-amber-100 text-amber-800" },
  confirmed:   { label: "Confirmed",   color: "bg-primary/10 text-primary" },
  in_progress: { label: "In progress", color: "bg-secondary/10 text-secondary" },
  completed:   { label: "Completed",   color: "bg-muted text-muted-foreground" },
  cancelled:   { label: "Cancelled",   color: "bg-destructive/10 text-destructive" },
};

export default async function TherapistSchedulePage() {
  const { user } = await requireRole(["therapist", "doctor", "special_educator"]);
  const tp = await getTherapistByProfileId(user.id);

  if (!tp) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        Profile not found. Please complete onboarding.
      </div>
    );
  }

  const [availability, upcomingSessions] = await Promise.all([
    getTherapistAvailability(tp.id),
    db
      .select({
        id: sessions.id,
        scheduledAt: sessions.scheduledAt,
        durationMinutes: sessions.durationMinutes,
        status: sessions.status,
        sessionType: sessions.sessionType,
        parentName: profiles.fullName,
      })
      .from(sessions)
      .leftJoin(profiles, eq(sessions.parentId, profiles.id))
      .where(
        and(
          eq(sessions.therapistId, user.id),
          gte(sessions.scheduledAt, new Date()),
          or(
            eq(sessions.status, "requested"),
            eq(sessions.status, "confirmed"),
            eq(sessions.status, "in_progress")
          )
        )
      )
      .orderBy(sessions.scheduledAt)
      .limit(20),
  ]);

  const initialSlots = availability.map((a) => ({
    id: a.id,
    dayOfWeek: a.dayOfWeek,
    startTime: a.startTime,
    endTime: a.endTime,
  }));

  return (
    <div className="space-y-8">
      {/* Upcoming sessions */}
      <section>
        <h1 className="text-xl font-semibold text-foreground mb-4">My schedule</h1>

        {upcomingSessions.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-6 text-center text-muted-foreground text-sm">
            No upcoming sessions.
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingSessions.map((s) => {
              const dt = new Date(s.scheduledAt);
              const st = STATUS_LABELS[s.status] ?? STATUS_LABELS.confirmed;
              return (
                <div key={s.id} className="bg-card border border-border rounded-xl p-4 flex gap-4">
                  <div className="flex flex-col items-center justify-center w-12 shrink-0 text-center">
                    <span className="text-xs text-muted-foreground font-medium uppercase">
                      {dt.toLocaleDateString("en-IN", { month: "short" })}
                    </span>
                    <span className="text-2xl font-bold text-primary leading-none">
                      {dt.getDate()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {s.parentName ?? "Parent"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {dt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                      {" · "}{s.durationMinutes} min{" · "}
                      <span className="capitalize">{s.sessionType?.replace("_", " ")}</span>
                    </p>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full self-start ${st.color}`}>
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Availability editor */}
      <section>
        <h2 className="text-base font-semibold text-foreground mb-1">Weekly availability</h2>
        <p className="text-xs text-muted-foreground mb-4">
          Set the hours you&apos;re available for sessions each week.
        </p>
        <AvailabilityCalendar initial={initialSlots} />
      </section>
    </div>
  );
}
