"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

const NOTIFICATION_TYPES = [
  { key: "session_confirmed", label: "Session confirmed",    desc: "When a therapist confirms your booking" },
  { key: "session_reminder",  label: "Session reminders",   desc: "15 minutes before a session starts" },
  { key: "session_cancelled", label: "Session cancelled",   desc: "When a session is cancelled" },
  { key: "note_shared",       label: "Session notes",       desc: "When your therapist shares session notes" },
  { key: "message",           label: "New messages",        desc: "Messages from your care team" },
  { key: "goal_achieved",     label: "Goal milestones",     desc: "When a milestone is marked as achieved" },
  { key: "weekly_digest",     label: "Weekly progress digest", desc: "Weekly email summary of your child's progress" },
];

const CHANNELS = [
  { key: "in_app", label: "In-app" },
  { key: "email",  label: "Email" },
  { key: "push",   label: "Push" },
];

export default function NotificationSettingsPage() {
  const [prefs, setPrefs] = useState<Record<string, Record<string, boolean>>>(() => {
    const p: Record<string, Record<string, boolean>> = {};
    for (const t of NOTIFICATION_TYPES) {
      p[t.key] = { in_app: true, email: true, push: true };
    }
    return p;
  });
  const [saved, setSaved] = useState(false);

  function toggle(type: string, channel: string) {
    setPrefs((prev) => ({
      ...prev,
      [type]: { ...prev[type], [channel]: !prev[type][channel] },
    }));
  }

  async function handleSave() {
    // In production: call a server action to persist prefs
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/children" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Notification preferences</h1>
          <p className="text-sm text-muted-foreground">Choose how and when you get notified</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {/* Header row */}
        <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-4 py-3 bg-muted/40 border-b border-border">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Notification</span>
          {CHANNELS.map((c) => (
            <span key={c.key} className="text-xs font-semibold text-muted-foreground uppercase tracking-wide text-center w-10">{c.label}</span>
          ))}
        </div>

        {NOTIFICATION_TYPES.map(({ key, label, desc }) => (
          <div key={key} className="grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center px-4 py-3 border-b border-border last:border-b-0">
            <div>
              <p className="text-sm font-medium text-foreground">{label}</p>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
            {CHANNELS.map((c) => (
              <div key={c.key} className="flex justify-center w-10">
                <button
                  type="button"
                  onClick={() => toggle(key, c.key)}
                  className={`w-8 h-5 rounded-full transition-all relative ${
                    prefs[key]?.[c.key] ? "bg-primary" : "bg-muted"
                  }`}
                  role="switch"
                  aria-checked={prefs[key]?.[c.key]}
                  aria-label={`${label} via ${c.label}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                    prefs[key]?.[c.key] ? "left-3.5" : "left-0.5"
                  }`} />
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>

      {saved && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm">
          <CheckCircle2 size={16} aria-hidden="true" />
          Preferences saved.
        </div>
      )}

      <button
        type="button"
        onClick={handleSave}
        className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all squishy-click"
      >
        Save preferences
      </button>
    </div>
  );
}
