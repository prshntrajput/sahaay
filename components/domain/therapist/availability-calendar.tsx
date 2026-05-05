"use client";

import { useState } from "react";
import { setAvailability } from "@/actions/therapist/profile";
import { Plus, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface Slot {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

interface AvailabilityCalendarProps {
  initial: Slot[];
}

export default function AvailabilityCalendar({ initial }: AvailabilityCalendarProps) {
  const [slots, setSlots] = useState<Slot[]>(initial);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  function addSlot(day: number) {
    setSlots((prev) => [
      ...prev,
      { id: crypto.randomUUID(), dayOfWeek: day, startTime: "09:00", endTime: "17:00" },
    ]);
  }

  function removeSlot(id: string) {
    setSlots((prev) => prev.filter((s) => s.id !== id));
  }

  function updateSlot(id: string, field: "startTime" | "endTime", value: string) {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  }

  async function handleSave() {
    setError(""); setSuccess(false); setLoading(true);
    try {
      await setAvailability({ slots: slots.map(({ dayOfWeek, startTime, endTime }) => ({ dayOfWeek, startTime, endTime })) });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {DAYS.map((dayLabel, dayIndex) => {
          const daySlots = slots.filter((s) => s.dayOfWeek === dayIndex);
          return (
            <div key={dayIndex} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-foreground">{dayLabel}</span>
                <button
                  type="button"
                  onClick={() => addSlot(dayIndex)}
                  className="flex items-center gap-1 text-xs text-primary font-medium hover:underline"
                  aria-label={`Add slot on ${dayLabel}`}
                >
                  <Plus size={14} aria-hidden="true" />
                  Add slot
                </button>
              </div>

              {daySlots.length === 0 && (
                <p className="text-xs text-muted-foreground">No availability</p>
              )}

              <div className="space-y-2">
                {daySlots.map((slot) => (
                  <div key={slot.id} className="flex items-center gap-2">
                    <input
                      type="time"
                      value={slot.startTime}
                      onChange={(e) => updateSlot(slot.id, "startTime", e.target.value)}
                      className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      aria-label="Start time"
                    />
                    <span className="text-muted-foreground text-xs">to</span>
                    <input
                      type="time"
                      value={slot.endTime}
                      onChange={(e) => updateSlot(slot.id, "endTime", e.target.value)}
                      className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      aria-label="End time"
                    />
                    <button
                      type="button"
                      onClick={() => removeSlot(slot.id)}
                      className="ml-auto text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Remove slot"
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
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
          Availability saved.
        </div>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={loading}
        className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click"
      >
        {loading ? "Saving…" : "Save availability"}
      </button>
    </div>
  );
}
