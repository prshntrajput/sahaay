import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { getChildById, getChildCareTeam } from "@/lib/db/queries/children";
import { getGoalsForChild, getRecentLogs } from "@/lib/db/queries/progress-logs";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";

const MOOD_ICON: Record<string, string> = {
  great:     "circle",
  good:      "circle",
  okay:      "circle",
  difficult: "circle",
  crisis:    "circle",
};

export default async function ChildProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await requireRole(["parent"]);

  const [child, careTeam, goals, recentLogs] = await Promise.all([
    getChildById(id),
    getChildCareTeam(id),
    getGoalsForChild(id),
    getRecentLogs(id, 7),
  ]);

  if (!child || child.parentId !== user.id) notFound();

  const ageMs = Date.now() - new Date(child.dateOfBirth).getTime();
  const ageYears = Math.floor(ageMs / (365.25 * 24 * 60 * 60 * 1000));
  const activeGoals = goals.filter((g) => g.status === "active");

  return (
    <div>
      {/* Header */}
      <section className="mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[32px] font-semibold leading-tight text-primary mb-1">
              {child.fullName}
            </h1>
            <p className="text-lg text-muted-foreground">
              {ageYears} years old
              {child.primaryConditions && child.primaryConditions.length > 0
                ? ` · ${child.primaryConditions.slice(0, 2).join(", ")}`
                : ""}
            </p>
          </div>
          <Link
            href={`/children/${id}/logs/new`}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-full text-sm font-semibold hover:bg-primary/90 transition-all squishy-click"
          >
            <Icon name="add" size={16} />
            Log Today
          </Link>
        </div>
      </section>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Link
          href={`/children/${id}/logs`}
          className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 text-center hover:border-primary hover:shadow-sm transition-all squishy-click"
        >
          <div className="w-10 h-10 rounded-full bg-secondary/15 flex items-center justify-center">
            <Icon name="monitoring" size={20} className="text-secondary" />
          </div>
          <span className="text-xs font-semibold text-foreground">Log Progress</span>
        </Link>
        <Link
          href={`/children/${id}/goals`}
          className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 text-center hover:border-primary hover:shadow-sm transition-all squishy-click"
        >
          <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center">
            <Icon name="flag" size={20} className="text-primary" />
          </div>
          <span className="text-xs font-semibold text-foreground">Goals</span>
        </Link>
        <Link
          href="/discover"
          className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 text-center hover:border-primary hover:shadow-sm transition-all squishy-click"
        >
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
            <Icon name="medical_services" size={20} className="text-amber-700" />
          </div>
          <span className="text-xs font-semibold text-foreground">Book Session</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* ── Left column ── */}
        <div className="md:col-span-8 space-y-6">
          {/* Recent Activity */}
          <div className="bg-card rounded-xl p-6 shadow-sm border-l-4 border-secondary">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-card-foreground">Recent Activity</h2>
              <Link href={`/children/${id}/logs`} className="text-xs font-bold text-primary hover:underline">
                View all
              </Link>
            </div>

            {recentLogs.length > 0 ? (
              <div className="space-y-3">
                {recentLogs.slice(0, 5).map((log) => {
                  const moodIcon = log.mood ? MOOD_ICON[log.mood] : null;
                  return (
                    <div
                      key={log.id}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <Icon name="circle" size={18} className="text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground line-clamp-2">
                          {log.notes?.slice(0, 100) ?? "No notes added"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(log.logDate).toLocaleDateString("en-IN", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                          })}
                          {log.mood && (
                            <span className="capitalize ml-2 opacity-60">· {log.mood}</span>
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Icon name="monitoring" size={40} className="text-muted-foreground mb-2 block" />
                <p className="text-sm text-muted-foreground">No activity logged yet.</p>
                <Link
                  href={`/children/${id}/logs/new`}
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary"
                >
                  <Icon name="add" size={16} />
                  Log first entry
                </Link>
              </div>
            )}
          </div>

          {/* Conditions */}
          {(child.primaryConditions?.length ?? 0) > 0 && (
            <div className="bg-card rounded-xl p-6 shadow-sm border-l-4 border-amber-600">
              <h2 className="text-xl font-semibold text-card-foreground mb-4">Profile</h2>
              <div className="flex flex-wrap gap-2">
                {child.primaryConditions?.map((cond) => (
                  <span key={cond} className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-700">
                    {cond}
                  </span>
                ))}
                {child.secondaryConditions?.map((cond) => (
                  <span key={cond} className="text-xs font-semibold px-3 py-1 rounded-full bg-muted text-muted-foreground">
                    {cond}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Right column ── */}
        <div className="md:col-span-4 space-y-6">
          {/* Active Goals */}
          <div className="bg-card rounded-xl p-6 shadow-sm border-l-4 border-primary">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-card-foreground">Goals</h2>
              <Link
                href={`/children/${id}/goals/new`}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-0.5"
              >
                <Icon name="add" size={16} />
                Add
              </Link>
            </div>

            {activeGoals.length > 0 ? (
              <div className="space-y-3">
                {activeGoals.slice(0, 4).map((goal) => (
                  <div
                    key={goal.id}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted transition-colors"
                  >
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-card-foreground">{goal.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">{goal.category}</p>
                    </div>
                  </div>
                ))}
                {activeGoals.length > 4 && (
                  <Link
                    href={`/children/${id}/goals`}
                    className="text-xs font-semibold text-primary hover:underline text-center block pt-1"
                  >
                    +{activeGoals.length - 4} more goals
                  </Link>
                )}
              </div>
            ) : (
              <div className="text-center py-6 border-2 border-dashed border-border rounded-xl">
                <Icon name="flag" size={40} className="text-muted-foreground mb-1 block" />
                <p className="text-xs text-muted-foreground">No active goals yet</p>
              </div>
            )}
          </div>

          {/* Care Team */}
          <div className="bg-card rounded-xl p-6 shadow-sm border-l-4 border-secondary">
            <h2 className="text-xl font-semibold text-card-foreground mb-4">Care Team</h2>

            {careTeam.length > 0 ? (
              <div className="space-y-2">
                {careTeam.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted transition-colors"
                  >
                    <div className="w-9 h-9 rounded-full bg-secondary/15 flex items-center justify-center text-secondary font-semibold text-sm shrink-0">
                      {member.therapistName?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-card-foreground">
                        {member.therapistName ?? "Unknown"}
                      </p>
                      <p className="text-xs text-muted-foreground">Therapist</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <Icon name="group" size={40} className="text-muted-foreground mb-1 block" />
                <p className="text-xs text-muted-foreground mb-3">No care team yet</p>
                <Link href="/discover" className="text-xs font-semibold text-primary hover:underline">
                  Find a specialist →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
