import { CheckCircle2, Circle } from "lucide-react";

interface Milestone {
  id: string;
  title: string;
  achievedAt: Date | string | null;
}

interface MilestoneProgressBarProps {
  milestones: Milestone[];
  compact?: boolean;
}

export default function MilestoneProgressBar({ milestones, compact = false }: MilestoneProgressBarProps) {
  if (milestones.length === 0) return null;

  const achieved = milestones.filter((m) => m.achievedAt).length;
  const pct = Math.round((achieved / milestones.length) * 100);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        {!compact && (
          <span className="text-xs text-muted-foreground">
            {achieved} / {milestones.length} milestones
          </span>
        )}
        <span className="text-xs font-semibold text-primary ml-auto">{pct}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${pct}% of milestones achieved`}
        />
      </div>
      {!compact && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {milestones.map((m) => (
            <div
              key={m.id}
              className={`flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${
                m.achievedAt
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {m.achievedAt
                ? <CheckCircle2 size={11} aria-hidden="true" />
                : <Circle size={11} aria-hidden="true" />}
              {m.title}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
