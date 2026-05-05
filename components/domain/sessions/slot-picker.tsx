"use client";

import { useState } from "react";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface Slot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

interface SlotPickerProps {
  availability: Slot[];
  bookedSlots?: string[]; // ISO strings of already-booked start times
  durationMinutes?: number;
  onSelect: (scheduledAt: string) => void;
  selectedSlot?: string | null;
}

function getNextOccurrences(availability: Slot[], weeks = 4): { date: Date; slot: Slot }[] {
  const results: { date: Date; slot: Slot }[] = [];
  const now = new Date();

  for (let dayOffset = 0; dayOffset < weeks * 7; dayOffset++) {
    const d = new Date(now);
    d.setDate(d.getDate() + dayOffset);
    const dayOfWeek = d.getDay();

    const matchingSlots = availability.filter((s) => s.dayOfWeek === dayOfWeek);
    for (const slot of matchingSlots) {
      const [h, m] = slot.startTime.split(":").map(Number);
      const slotDate = new Date(d);
      slotDate.setHours(h, m, 0, 0);
      if (slotDate > now) {
        results.push({ date: slotDate, slot });
      }
    }
  }

  return results.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export default function SlotPicker({
  availability, bookedSlots = [], durationMinutes = 50, onSelect, selectedSlot,
}: SlotPickerProps) {
  const [activeWeek, setActiveWeek] = useState(0);
  const allSlots = getNextOccurrences(availability, 4);

  // Group by week
  const now = new Date();
  const weekBuckets: { date: Date; slot: Slot }[][] = [[], [], [], []];
  for (const s of allSlots) {
    const diff = Math.floor((s.date.getTime() - now.getTime()) / (7 * 24 * 60 * 60 * 1000));
    const week = Math.min(diff, 3);
    if (week >= 0) weekBuckets[week].push(s);
  }

  const weekLabels = ["This week", "Next week", "In 2 weeks", "In 3 weeks"];

  if (availability.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        This therapist has no availability set yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Week tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {weekLabels.map((label, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveWeek(idx)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all squishy-click ${
              activeWeek === idx
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:border-primary hover:text-primary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Slots */}
      {weekBuckets[activeWeek].length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No slots available this week.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {weekBuckets[activeWeek].map(({ date, slot }) => {
            const iso = date.toISOString();
            const isBooked = bookedSlots.includes(iso);
            const isSelected = selectedSlot === iso;

            return (
              <button
                key={iso}
                type="button"
                disabled={isBooked}
                onClick={() => onSelect(iso)}
                className={`rounded-xl border p-3 text-left transition-all squishy-click ${
                  isBooked
                    ? "opacity-40 cursor-not-allowed bg-muted"
                    : isSelected
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-border hover:border-primary hover:text-primary"
                }`}
              >
                <p className={`text-xs font-semibold ${isSelected ? "text-primary-foreground" : "text-foreground"}`}>
                  {DAYS[date.getDay()]}{" "}
                  {date.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </p>
                <p className={`text-[11px] mt-0.5 ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                  {date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  {" · "}{durationMinutes} min
                </p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
