import { Smile, SmilePlus, Meh, Frown, Circle } from "lucide-react";
import type { LucideProps } from "lucide-react";
import type { ComponentType } from "react";

const MOOD_META: Record<string, { Icon: ComponentType<LucideProps>; color: string; label: string }> = {
  great:     { Icon: SmilePlus, color: "text-green-600",    label: "Great" },
  good:      { Icon: Smile,     color: "text-primary",      label: "Good" },
  okay:      { Icon: Meh,       color: "text-amber-600",    label: "Okay" },
  difficult: { Icon: Frown,     color: "text-orange-600",   label: "Difficult" },
  crisis:    { Icon: Frown,     color: "text-destructive",  label: "Crisis" },
};

interface LogEntry {
  id: string;
  logDate: string;
  mood: string | null;
  notes: string | null;
  behaviors: string[] | null;
  category: string | null;
  createdAt: Date | string;
}

interface LogTimelineProps {
  logs: LogEntry[];
}

export default function LogTimeline({ logs }: LogTimelineProps) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground text-sm">
        No logs yet. Use the quick-log to record today&apos;s observations.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((log, idx) => {
        const moodMeta = log.mood ? MOOD_META[log.mood] : null;
        const dt = new Date(log.logDate);

        return (
          <div key={log.id} className="flex gap-3">
            <div className="flex flex-col items-center shrink-0 w-8">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                {moodMeta ? (
                  <moodMeta.Icon size={18} className={moodMeta.color} aria-label={moodMeta.label} />
                ) : (
                  <Circle size={18} className="text-muted-foreground" aria-hidden="true" />
                )}
              </div>
              {idx < logs.length - 1 && <div className="w-0.5 flex-1 bg-border mt-1" />}
            </div>

            <div className="flex-1 pb-4 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-foreground">
                  {dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
                {log.mood && (
                  <span className="text-[10px] text-muted-foreground capitalize">{log.mood}</span>
                )}
              </div>

              {log.behaviors && log.behaviors.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-1.5">
                  {log.behaviors.map((b) => (
                    <span key={b} className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                      {b}
                    </span>
                  ))}
                </div>
              )}

              {log.notes && <p className="text-sm text-foreground">{log.notes}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
