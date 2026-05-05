import { requireRole } from "@/lib/auth/guards";
import { getChildrenForParent } from "@/lib/db/queries/children";
import { getUpcomingSessionsForParent } from "@/lib/db/queries/sessions";
import Link from "next/link";
import { CalendarDays, Plus, Baby, ChevronRight, User, Flag, TrendingUp, MessageCircle, Search, Bell } from "lucide-react";

function getAge(dateOfBirth: string): string {
  const dob = new Date(dateOfBirth);
  const now = new Date();
  const totalMonths =
    (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth());
  if (totalMonths < 12) return `${totalMonths} mo`;
  const y = Math.floor(totalMonths / 12);
  const m = totalMonths % 12;
  return m > 0 ? `${y}y ${m}mo` : `${y}y`;
}

function getInitials(name: string): string {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default async function ChildrenHomePage() {
  const { user, profile } = await requireRole(["parent"]);

  const [childList, upcomingSessions] = await Promise.all([
    getChildrenForParent(user.id),
    getUpcomingSessionsForParent(user.id),
  ]);

  const firstName = profile.fullName?.split(" ")[0] ?? "there";
  const nextSession = upcomingSessions[0];

  return (
    <div className="space-y-6 max-w-2xl mx-auto">

      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          {greeting()}, {firstName}
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {childList.length === 0
            ? "Add your child to get started"
            : `${childList.length} ${childList.length === 1 ? "child" : "children"} · ${upcomingSessions.length} upcoming session${upcomingSessions.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      {/* Next session banner */}
      {nextSession && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <CalendarDays size={18} className="text-primary" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide">Next session</p>
            <p className="text-sm font-medium text-foreground">
              {new Date(nextSession.scheduledAt).toLocaleDateString("en-IN", {
                weekday: "short", day: "numeric", month: "short",
              })}{" · "}
              {new Date(nextSession.scheduledAt).toLocaleTimeString("en-IN", {
                hour: "2-digit", minute: "2-digit",
              })}
            </p>
            <p className="text-xs text-muted-foreground capitalize">
              {nextSession.sessionType.replace("_", " ")}
            </p>
          </div>
          <Link
            href={`/sessions/${nextSession.id}`}
            className="shrink-0 text-xs font-semibold text-primary hover:underline"
          >
            View
          </Link>
        </div>
      )}

      {/* Children */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Children</h2>
          <Link
            href="/children/new"
            className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <Plus size={14} aria-hidden="true" />
            Add child
          </Link>
        </div>

        {childList.length === 0 ? (
          <div className="bg-card border-2 border-dashed border-border rounded-xl p-8 text-center space-y-3">
            <Baby size={40} className="text-muted-foreground mx-auto" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground">No children added yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Add your child&apos;s profile to start tracking progress and booking therapy sessions.
              </p>
            </div>
            <Link
              href="/children/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all squishy-click"
            >
              <Plus size={14} aria-hidden="true" />
              Add first child
            </Link>
          </div>
        ) : (
          childList.map((child) => {
            const conditions = [
              ...(child.primaryConditions ?? []),
              ...(child.secondaryConditions ?? []),
            ].slice(0, 3);

            return (
              <div key={child.id} className="bg-card border border-border rounded-xl overflow-hidden">
                {/* Child header */}
                <div className="flex items-center gap-3 p-4">
                  <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                    {getInitials(child.fullName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{child.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {getAge(child.dateOfBirth)} old
                      {conditions.length > 0 && " · "}
                      {conditions.map((c) => c.replace(/_/g, " ")).join(", ")}
                    </p>
                  </div>
                  <Link
                    href={`/children/${child.id}`}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={`View ${child.fullName}'s profile`}
                  >
                    <ChevronRight size={20} aria-hidden="true" />
                  </Link>
                </div>

                {/* Quick actions */}
                <div className="grid grid-cols-3 border-t border-border divide-x divide-border">
                  <Link
                    href={`/children/${child.id}`}
                    className="flex flex-col items-center gap-1 py-3 hover:bg-muted transition-colors"
                  >
                    <User size={18} className="text-muted-foreground" aria-hidden="true" />
                    <span className="text-[10px] font-medium text-muted-foreground">Profile</span>
                  </Link>
                  <Link
                    href={`/children/${child.id}/goals`}
                    className="flex flex-col items-center gap-1 py-3 hover:bg-muted transition-colors"
                  >
                    <Flag size={18} className="text-muted-foreground" aria-hidden="true" />
                    <span className="text-[10px] font-medium text-muted-foreground">Goals</span>
                  </Link>
                  <Link
                    href={`/children/${child.id}/logs`}
                    className="flex flex-col items-center gap-1 py-3 hover:bg-muted transition-colors"
                  >
                    <TrendingUp size={18} className="text-muted-foreground" aria-hidden="true" />
                    <span className="text-[10px] font-medium text-muted-foreground">Progress</span>
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Quick links */}
      {childList.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/sessions"
            className="flex items-center gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary hover:shadow-sm transition-all"
          >
            <CalendarDays size={20} className="text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground">Sessions</p>
              <p className="text-xs text-muted-foreground">
                {upcomingSessions.length > 0
                  ? `${upcomingSessions.length} upcoming`
                  : "Book a session"}
              </p>
            </div>
          </Link>
          <Link
            href="/messages"
            className="flex items-center gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary hover:shadow-sm transition-all"
          >
            <MessageCircle size={20} className="text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground">Messages</p>
              <p className="text-xs text-muted-foreground">Care team chat</p>
            </div>
          </Link>
          <Link
            href="/discover"
            className="flex items-center gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary hover:shadow-sm transition-all"
          >
            <Search size={20} className="text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground">Find therapist</p>
              <p className="text-xs text-muted-foreground">Browse specialists</p>
            </div>
          </Link>
          <Link
            href="/notifications"
            className="flex items-center gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary hover:shadow-sm transition-all"
          >
            <Bell size={20} className="text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground">Notifications</p>
              <p className="text-xs text-muted-foreground">Updates & alerts</p>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
