import { requireRole } from "@/lib/auth/guards";
import { getNotificationsForUser } from "@/lib/db/queries/notifications";
import MarkAllReadButton from "./mark-all-read-button";
import { BellOff, CalendarCheck, CalendarX, AlarmClock, FileText, MessageCircle, Trophy, BadgeCheck, Bell } from "lucide-react";
import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";

const TYPE_ICONS: Record<string, ComponentType<LucideProps>> = {
  session_confirmed: CalendarCheck,
  session_cancelled: CalendarX,
  session_reminder:  AlarmClock,
  note_shared:       FileText,
  message:           MessageCircle,
  goal_achieved:     Trophy,
  therapist_verified:BadgeCheck,
  default:           Bell,
};

export default async function NotificationsPage() {
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator", "admin"]);
  const notifs = await getNotificationsForUser(user.id);

  const unreadCount = notifs.filter((n) => !n.readAt).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-muted-foreground">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && <MarkAllReadButton />}
      </div>

      {notifs.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <BellOff size={40} className="text-muted-foreground mb-3 mx-auto" aria-hidden="true" />
          <p className="text-sm font-medium text-muted-foreground">All caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifs.map((n) => {
            const IconComp = TYPE_ICONS[n.type] ?? TYPE_ICONS.default;
            const isUnread = !n.readAt;

            return (
              <div
                key={n.id}
                className={`flex items-start gap-3 bg-card border rounded-xl p-4 transition-colors ${
                  isUnread ? "border-primary/30 bg-primary/5" : "border-border"
                }`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                  isUnread ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                }`}>
                  <IconComp size={18} aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${isUnread ? "text-foreground" : "text-muted-foreground"}`}>
                    {n.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{n.body}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {new Date(n.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric", month: "short",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </p>
                </div>
                {isUnread && (
                  <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" aria-label="Unread" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
