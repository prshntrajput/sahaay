"use client";

import { useState } from "react";
import { createProgressLog } from "@/actions/progress/logs";
import { SmilePlus, Smile, Meh, Frown, AlertCircle, CheckCircle2 } from "lucide-react";
import type { LucideProps } from "lucide-react";
import type { ComponentType } from "react";

const MOODS: { value: string; Icon: ComponentType<LucideProps>; label: string; color: string }[] = [
  { value: "great",     Icon: SmilePlus, label: "Great",    color: "text-green-600" },
  { value: "good",      Icon: Smile,     label: "Good",     color: "text-primary" },
  { value: "okay",      Icon: Meh,       label: "Okay",     color: "text-amber-600" },
  { value: "difficult", Icon: Frown,     label: "Difficult",color: "text-orange-600" },
  { value: "crisis",    Icon: Frown,     label: "Crisis",   color: "text-destructive" },
];

const BEHAVIOR_CHIPS = [
  "Good focus", "Meltdown", "Verbal communication", "Eye contact",
  "Stimming", "Social play", "Following instructions", "Aggression",
  "Self-harm", "Sleep issues", "Eating well", "Sensory sensitivity",
];

interface QuickLogFormProps {
  childId: string;
  onSuccess?: () => void;
}

export default function QuickLogForm({ childId, onSuccess }: QuickLogFormProps) {
  const [mood, setMood] = useState<string | null>(null);
  const [behaviors, setBehaviors] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function toggleBehavior(b: string) {
    setBehaviors((prev) => prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!mood) { setError("Please select a mood"); return; }
    setError(""); setLoading(true);

    try {
      await createProgressLog({
        childId,
        logDate: new Date().toISOString().split("T")[0],
        mood,
        behaviors,
        notes: notes.trim() || undefined,
      });
      setSuccess(true);
      setMood(null); setBehaviors([]); setNotes("");
      onSuccess?.();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Mood */}
      <div>
        <p className="text-sm font-semibold text-foreground mb-2">How was today?</p>
        <div className="flex gap-3 justify-around">
          {MOODS.map(({ value, Icon, label, color }) => (
            <button
              key={value}
              type="button"
              onClick={() => setMood(value)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all squishy-click ${
                mood === value ? "bg-primary/10 scale-110" : "hover:bg-muted"
              }`}
              aria-pressed={mood === value}
              aria-label={label}
            >
              <Icon size={30} className={color} aria-hidden="true" strokeWidth={mood === value ? 2.5 : 1.75} />
              <span className="text-[10px] text-muted-foreground font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Behaviors */}
      <div>
        <p className="text-sm font-semibold text-foreground mb-2">What did you observe?</p>
        <div className="flex flex-wrap gap-2">
          {BEHAVIOR_CHIPS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => toggleBehavior(b)}
              aria-pressed={behaviors.includes(b)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-all squishy-click ${
                behaviors.includes(b)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border hover:border-primary hover:text-primary"
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <label htmlFor="log-notes" className="text-sm font-semibold text-foreground">Add a note</label>
        <textarea
          id="log-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          maxLength={3000}
          placeholder="Anything specific that happened today…"
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all resize-none"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-xl text-destructive text-sm">
          <AlertCircle size={16} aria-hidden="true" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm">
          <CheckCircle2 size={16} aria-hidden="true" />
          Log saved!
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !mood}
        className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click"
      >
        {loading ? "Saving…" : "Save log"}
      </button>
    </form>
  );
}
