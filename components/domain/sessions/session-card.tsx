import Link from "next/link";
import { Video, ChevronRight, Clock, CalendarCheck, CalendarX, User } from "lucide-react";

const STATUS_META: Record<string, { label: string; color: string }> = {
  requested:   { label: "Requested",   color: "bg-amber-100 text-amber-800" },
  confirmed:   { label: "Confirmed",   color: "bg-primary/10 text-primary" },
  in_progress: { label: "In progress", color: "bg-secondary/10 text-secondary" },
  completed:   { label: "Completed",   color: "bg-muted text-muted-foreground" },
  cancelled:   { label: "Cancelled",   color: "bg-destructive/10 text-destructive" },
  no_show:     { label: "No show",     color: "bg-muted text-muted-foreground" },
};

const TYPE_LABELS: Record<string, string> = {
  consultation:    "Consultation",
  therapy:         "Therapy",
  assessment:      "Assessment",
  parent_coaching: "Parent coaching",
};

interface SessionCardProps {
  id: string;
  scheduledAt: Date | string;
  durationMinutes: number;
  status: string;
  sessionType: string;
  therapistName?: string | null;
  childName?: string | null;
  videoRoomUrl?: string | null;
  href?: string;
}

export default function SessionCard({
  scheduledAt, durationMinutes, status, sessionType,
  therapistName, childName, videoRoomUrl, href,
}: SessionCardProps) {
  const dt = new Date(scheduledAt);
  const meta = STATUS_META[status] ?? STATUS_META.confirmed;
  const isLive = status === "in_progress";
  const isUpcoming = status === "confirmed" &&
    dt.getTime() - Date.now() < 15 * 60 * 1000 && dt.getTime() > Date.now();

  const card = (
    <div className={`bg-card border rounded-xl p-4 transition-all ${isLive ? "border-secondary shadow-md" : "border-border hover:border-primary hover:shadow-sm"}`}>
      <div className="flex items-start gap-3">
        {/* Date block */}
        <div className="flex flex-col items-center justify-center w-11 shrink-0 text-center">
          <span className="text-[10px] text-muted-foreground font-medium uppercase">
            {dt.toLocaleDateString("en-IN", { month: "short" })}
          </span>
          <span className="text-xl font-bold text-primary leading-none">
            {dt.getDate()}
          </span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-foreground">
              {TYPE_LABELS[sessionType] ?? sessionType}
              {childName ? ` · ${childName}` : ""}
            </p>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${meta.color}`}>
              {meta.label}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {dt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            {" · "}{durationMinutes} min
            {therapistName ? ` · ${therapistName}` : ""}
          </p>
        </div>

        {/* Action */}
        <div className="shrink-0">
          {(isLive || isUpcoming) && videoRoomUrl ? (
            <a
              href={videoRoomUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 bg-secondary text-secondary-foreground text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-secondary/90 transition-all squishy-click"
            >
              <Video size={14} aria-hidden="true" />
              Join
            </a>
          ) : (
            <ChevronRight size={20} className="text-muted-foreground" aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  );

  if (href) return <Link href={href}>{card}</Link>;
  return card;
}
