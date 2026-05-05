"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createGoal } from "@/actions/progress/goals";
import { Icon } from "@/components/ui/icon";

const CATEGORIES = [
  { value: "speech",     label: "Speech" },
  { value: "motor",      label: "Motor" },
  { value: "social",     label: "Social" },
  { value: "cognitive",  label: "Cognitive" },
  { value: "behavioral", label: "Behavioral" },
  { value: "academic",   label: "Academic" },
] as const;

export default function AddGoalModal({ childId }: { childId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("speech");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(""); setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createGoal({
        childId,
        category,
        title: fd.get("title") as string,
        description: (fd.get("description") as string) || undefined,
        targetDate: (fd.get("targetDate") as string) || undefined,
      });
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-all squishy-click"
      >
        <Icon name="add" size={16} />
        Add goal
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <div className="bg-card rounded-2xl border border-border shadow-lg w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">New goal</h2>
              <button type="button" onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">Category</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(({ value, label }) => (
                    <button key={value} type="button" onClick={() => setCategory(value)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-all squishy-click ${category === value ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary hover:text-primary"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="goal-title" className="text-sm font-semibold text-foreground">Goal title *</label>
                <input id="goal-title" name="title" type="text" required minLength={3}
                  placeholder="e.g. Use 3-word sentences spontaneously"
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all" />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="goal-desc" className="text-sm font-semibold text-foreground">Description</label>
                <textarea id="goal-desc" name="description" rows={2} maxLength={1000}
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all resize-none" />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="goal-date" className="text-sm font-semibold text-foreground">Target date</label>
                <input id="goal-date" name="targetDate" type="date"
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all" />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-xl text-destructive text-sm">
                  <Icon name="error" size={16} />{error}
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click">
                {loading ? "Saving…" : "Create goal"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
