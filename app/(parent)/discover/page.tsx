import { requireRole } from "@/lib/auth/guards";
import {
  getVerifiedTherapists,
  getSessionsWithTherapist,
  getUpcomingSessionWithTherapist,
} from "@/lib/db/queries/therapists";
import Link from "next/link";
import { Video, CalendarDays, Clock, ChevronRight, HelpCircle, ArrowRight, SlidersHorizontal, ArrowUpDown, Users, Search, BadgeCheck } from "lucide-react";

const SPECIALIZATION_FILTERS = [
  { label: "All",          value: "" },
  { label: "Speech",       value: "speech" },
  { label: "Occupational", value: "occupational" },
  { label: "ABA",          value: "aba" },
  { label: "Behavioral",   value: "behavioral" },
  { label: "Sensory",      value: "sensory" },
  { label: "Educational",  value: "educational" },
];

function sessionStatusBadge(status: string) {
  switch (status) {
    case "in_progress": return "bg-primary/15 text-primary";
    case "confirmed":   return "bg-secondary/15 text-secondary";
    case "completed":   return "bg-muted text-muted-foreground";
    case "cancelled":   return "bg-destructive/15 text-destructive";
    default:            return "bg-muted text-muted-foreground";
  }
}

export default async function DiscoverPage() {
  const { user } = await requireRole(["parent"]);

  const [therapists, allSessions, liveSession] = await Promise.all([
    getVerifiedTherapists(6),
    getSessionsWithTherapist(user.id),
    getUpcomingSessionWithTherapist(user.id),
  ]);

  const upcomingSessions = allSessions.filter(
    (s) => s.status === "confirmed" || s.status === "in_progress"
  );
  const pastSessions = allSessions.filter((s) => s.status === "completed").slice(0, 3);

  const isLive =
    liveSession?.status === "in_progress" ||
    (liveSession &&
      new Date(liveSession.scheduledAt).getTime() - Date.now() < 15 * 60 * 1000);

  return (
    <div>
      {/* Page title */}
      <section className="mb-8">
        <h1 className="text-[32px] font-semibold leading-tight text-primary mb-1">
          Therapy & Consultation
        </h1>
        <p className="text-lg text-muted-foreground">
          Find verified specialists, manage your bookings, and join sessions.
        </p>
      </section>

      {/* Upcoming Now banner */}
      {liveSession && (
        <div
          className={`mb-8 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between ${
            isLive ? "bg-secondary text-secondary-foreground" : "bg-accent text-accent-foreground"
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-white/20 shrink-0">
              {isLive ? <Video size={30} aria-hidden="true" /> : <CalendarDays size={30} aria-hidden="true" />}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider mb-0.5 opacity-70">
                {isLive ? "Upcoming Now" : "Next Session"}
              </p>
              <h2 className="text-lg font-semibold capitalize">
                {liveSession.sessionType?.replace("_", " ")} with{" "}
                {liveSession.therapistName ?? "Your Therapist"}
              </h2>
              <p className="text-sm opacity-80">
                {new Date(liveSession.scheduledAt).toLocaleString("en-IN", {
                  weekday: "long",
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                · {liveSession.durationMinutes} mins
              </p>
            </div>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            {liveSession.videoRoomUrl && (
              <a
                href={liveSession.videoRoomUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-card text-foreground hover:bg-muted transition-all squishy-click"
              >
                <Video size={14} aria-hidden="true" />
                Join Session
              </a>
            )}
            <Link
              href={`/sessions/${liveSession.id}`}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border border-white/30 hover:bg-white/10 transition-all squishy-click"
            >
              <Clock size={14} aria-hidden="true" />
              Reschedule
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* ── Left: My Bookings ── */}
        <div className="md:col-span-4 space-y-6">
          <div className="bg-card rounded-xl p-6 shadow-sm border-l-4 border-amber-600">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-card-foreground">My Bookings</h2>
              <span className="text-xs font-bold text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                {upcomingSessions.length} upcoming
              </span>
            </div>

            {upcomingSessions.length > 0 ? (
              <div className="space-y-3 mb-6">
                {upcomingSessions.slice(0, 4).map((session) => (
                  <Link
                    key={session.id}
                    href={`/sessions/${session.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-secondary/15 flex items-center justify-center shrink-0 text-secondary font-semibold text-sm">
                      {session.therapistName?.[0]?.toUpperCase() ?? "T"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-card-foreground truncate">
                        {session.therapistName ?? "Therapist"}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {session.sessionType?.replace("_", " ")} ·{" "}
                        {new Date(session.scheduledAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sessionStatusBadge(session.status)}`}>
                      {session.status === "in_progress" ? "LIVE" : session.status.toUpperCase()}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 mb-4">
                <CalendarDays size={32} className="text-muted-foreground mb-2 mx-auto" aria-hidden="true" />
                <p className="text-sm text-muted-foreground">No upcoming sessions</p>
              </div>
            )}

            {pastSessions.length > 0 && (
              <>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">
                  Past Sessions
                </p>
                <div className="space-y-2">
                  {pastSessions.map((session) => (
                    <Link
                      key={session.id}
                      href={`/sessions/${session.id}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted transition-colors opacity-60 hover:opacity-100"
                    >
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 text-muted-foreground text-xs font-semibold">
                        {session.therapistName?.[0]?.toUpperCase() ?? "T"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">
                          {session.therapistName ?? "Therapist"}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {new Date(session.scheduledAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <ChevronRight size={16} className="text-muted-foreground" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Quick Help */}
          <div className="bg-primary text-primary-foreground rounded-xl p-6">
            <HelpCircle size={30} className="mb-3" aria-hidden="true" />
            <p className="text-base font-semibold mb-1">Need help choosing?</p>
            <p className="text-sm opacity-80 mb-4">
              Describe your child's needs and let our AI recommend the right specialist.
            </p>
            <Link
              href="/saathi"
              className="inline-flex items-center gap-2 text-sm font-bold bg-white/20 hover:bg-white/30 transition-all px-4 py-2 rounded-full squishy-click"
            >
              Ask Saathi
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* ── Right: Expert Specialists ── */}
        <div className="md:col-span-8">
          <div className="bg-card rounded-xl p-6 shadow-sm border-l-4 border-secondary">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-semibold text-card-foreground">Expert Specialists</h2>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors squishy-click">
                  <SlidersHorizontal size={14} aria-hidden="true" />
                  Filters
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors squishy-click">
                  <ArrowUpDown size={14} aria-hidden="true" />
                  Sort
                </button>
              </div>
            </div>

            {/* Specialization filter chips */}
            <div className="flex gap-2 flex-wrap mb-6">
              {SPECIALIZATION_FILTERS.map((f) => (
                <button
                  key={f.value}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all squishy-click ${
                    f.value === ""
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {therapists.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {therapists.map((therapist) => (
                  <TherapistCard key={therapist.id} therapist={therapist} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users size={48} className="text-muted-foreground mb-3 mx-auto" aria-hidden="true" />
                <p className="text-foreground font-medium mb-1">No verified specialists yet</p>
                <p className="text-sm text-muted-foreground">Check back soon — we're onboarding experts.</p>
              </div>
            )}

            {/* Can't find the right fit */}
            <div className="mt-6 p-4 rounded-xl bg-muted/50 border border-border flex items-center gap-4">
              <Search size={24} className="text-primary shrink-0" aria-hidden="true" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">Can't find the right fit?</p>
                <p className="text-xs text-muted-foreground">
                  Tell us your needs and we'll match you with the best specialist.
                </p>
              </div>
              <Link
                href="/saathi"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-full text-xs font-bold hover:bg-primary/90 transition-all squishy-click shrink-0"
              >
                Get matched
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TherapistCard({
  therapist,
}: {
  therapist: {
    id: string;
    profileId: string;
    fullName: string | null;
    avatarUrl: string | null;
    specializations: string[] | null;
    languages: string[] | null;
    yearsExperience: number | null;
    hourlyRateInr: string | null;
    bio: string | null;
    verificationStatus: string;
  };
}) {
  const initials = therapist.fullName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "T";

  const primarySpec = therapist.specializations?.[0];
  const rate = therapist.hourlyRateInr
    ? `₹${Number(therapist.hourlyRateInr).toLocaleString("en-IN")}/hr`
    : null;

  return (
    <div className="flex flex-col rounded-xl border border-border p-4 hover:border-primary hover:shadow-md transition-all">
      {/* Avatar + verified badge */}
      <div className="flex items-start justify-between mb-3">
        <div className="relative">
          {therapist.avatarUrl ? (
            <img
              src={therapist.avatarUrl}
              alt={therapist.fullName ?? "Therapist"}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-secondary/15 flex items-center justify-center text-secondary font-bold text-sm">
              {initials}
            </div>
          )}
          <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
            <BadgeCheck size={12} className="text-primary-foreground" aria-hidden="true" />
          </span>
        </div>
        {rate && (
          <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
            {rate}
          </span>
        )}
      </div>

      {/* Name + specialization */}
      <p className="text-sm font-semibold text-card-foreground mb-0.5">
        {therapist.fullName ?? "Specialist"}
      </p>
      {primarySpec && (
        <p className="text-xs text-muted-foreground capitalize mb-3">
          {primarySpec} Therapist
          {therapist.yearsExperience ? ` · ${therapist.yearsExperience} yrs` : ""}
        </p>
      )}

      {/* Bio snippet */}
      {therapist.bio && (
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3 flex-1">{therapist.bio}</p>
      )}

      {/* Languages */}
      {therapist.languages && therapist.languages.length > 0 && (
        <div className="flex gap-1 flex-wrap mb-3">
          {therapist.languages.slice(0, 3).map((lang) => (
            <span
              key={lang}
              className="text-[10px] font-bold bg-muted text-muted-foreground px-2 py-0.5 rounded-full uppercase"
            >
              {lang}
            </span>
          ))}
        </div>
      )}

      {/* CTA */}
      <Link
        href={`/discover/${therapist.id}`}
        className="w-full py-2 mt-auto rounded-lg bg-primary/10 text-primary text-sm font-semibold text-center hover:bg-primary hover:text-primary-foreground transition-all squishy-click"
      >
        View Profile
      </Link>
    </div>
  );
}
