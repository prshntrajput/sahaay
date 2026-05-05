"use client";

import { useState } from "react";
import MilestoneProgressBar from "./milestone-progress-bar";
import { updateGoal, achieveMilestone } from "@/actions/progress/goals";
import { ChevronDown } from "lucide-react";

const CATEGORY_COLORS: Record<string, string> = {
  speech:     "bg-blue-100 text-blue-800",
  motor:      "bg-green-100 text-green-800",
  social:     "bg-purple-100 text-purple-800",
  cognitive:  "bg-amber-100 text-amber-800",
  behavioral: "bg-red-100 text-red-800",
  academic:   "bg-primary/10 text-primary",
};

const STATUS_COLORS: Record<string, string> = {
  active:   "bg-primary/10 text-primary",
  achieved: "bg-green-100 text-green-800",
  paused:   "bg-muted text-muted-foreground",
  archived: "bg-muted text-muted-foreground",
};

interface GoalCardProps {
  goal: {
    id: string;
    childId: string;
    category: string;
    title: string;
    description: string | null;
    targetDate: string | null;
    status: string;
  };
  milestones: {
    id: string;
    title: string;
    achievedAt: Date | string | null;
  }[];
}

export default function GoalCard({ goal, milestones }: GoalCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full p-4 text-left hover:bg-muted/40 transition-colors"
      >
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${CATEGORY_COLORS[goal.category] ?? CATEGORY_COLORS.academic}`}>
                {goal.category}
              </span>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[goal.status] ?? STATUS_COLORS.active}`}>
                {goal.status}
              </span>
            </div>
            <p className="text-sm font-semibold text-foreground">{goal.title}</p>
            {milestones.length > 0 && (
              <div className="mt-2">
                <MilestoneProgressBar milestones={milestones} compact />
              </div>
            )}
          </div>
          <ChevronDown size={18} className={`text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-border">
          {goal.description && (
            <p className="text-sm text-muted-foreground pt-3">{goal.description}</p>
          )}
          {goal.targetDate && (
            <p className="text-xs text-muted-foreground">
              Target: {new Date(goal.targetDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          )}
          {milestones.length > 0 && (
            <MilestoneProgressBar milestones={milestones} />
          )}
        </div>
      )}
    </div>
  );
}
