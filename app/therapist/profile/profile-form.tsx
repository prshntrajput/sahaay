"use client";

import { useState } from "react";
import { updateTherapistProfile } from "@/actions/therapist/profile";
import { AlertCircle, CheckCircle2 } from "lucide-react";

const SPECIALIZATIONS = [
  "speech", "occupational", "aba", "behavioral", "sensory",
  "educational", "physiotherapy", "cognitive", "play_therapy",
];
const SPEC_LABELS: Record<string, string> = {
  speech: "Speech Therapy", occupational: "Occupational Therapy",
  aba: "ABA Therapy", behavioral: "Behavioral Therapy",
  sensory: "Sensory Integration", educational: "Special Education",
  physiotherapy: "Physiotherapy", cognitive: "Cognitive Therapy",
  play_therapy: "Play Therapy",
};
const LANGUAGES = [
  { value: "en", label: "English" }, { value: "hi", label: "हिन्दी" },
  { value: "ta", label: "தமிழ்" }, { value: "bn", label: "বাংলা" },
  { value: "mr", label: "मराठी" }, { value: "te", label: "తెలుగు" },
  { value: "kn", label: "ಕನ್ನಡ" }, { value: "ml", label: "മലയാളം" },
];

export interface ProfileFormProps {
  initial: {
    fullName: string;
    bio: string;
    specializations: string[];
    languages: string[];
    yearsExperience: number;
    hourlyRateInr: string | null;
    verificationStatus: string;
  };
}

export default function ProfileForm({ initial }: ProfileFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [specializations, setSpecializations] = useState<string[]>(initial.specializations ?? []);
  const [languages, setLanguages] = useState<string[]>(initial.languages ?? ["en"]);

  function toggle<T>(arr: T[], setArr: (v: T[]) => void, val: T) {
    setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(""); setSuccess(false); setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await updateTherapistProfile({
        fullName: fd.get("fullName") as string,
        bio: fd.get("bio") as string,
        specializations,
        languages,
        yearsExperience: Number(fd.get("yearsExperience")) || 0,
        hourlyRateInr: Number(fd.get("hourlyRateInr")) || undefined,
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const statusColors: Record<string, string> = {
    pending: "bg-amber-50 border-amber-200 text-amber-800",
    verified: "bg-green-50 border-green-200 text-green-800",
    rejected: "bg-destructive/10 border-destructive/20 text-destructive",
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className={`p-3 rounded-xl border text-sm font-medium ${statusColors[initial.verificationStatus] ?? statusColors.pending}`}>
        Verification status: <span className="capitalize">{initial.verificationStatus}</span>
        {initial.verificationStatus === "pending" && (
          <span className="block text-xs font-normal mt-0.5 opacity-80">
            Upload your credentials from this page. You will be visible to families after admin review.
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="fullName" className="text-sm font-semibold text-foreground">Full name *</label>
        <input id="fullName" name="fullName" type="text" required minLength={2}
          defaultValue={initial.fullName}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="bio" className="text-sm font-semibold text-foreground">Bio</label>
        <textarea id="bio" name="bio" rows={4} maxLength={1000}
          defaultValue={initial.bio}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all resize-none" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="yearsExperience" className="text-sm font-semibold text-foreground">Years experience</label>
          <input id="yearsExperience" name="yearsExperience" type="number" min={0} max={50}
            defaultValue={initial.yearsExperience}
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="hourlyRateInr" className="text-sm font-semibold text-foreground">Hourly rate (₹)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">₹</span>
            <input id="hourlyRateInr" name="hourlyRateInr" type="number" min={0}
              defaultValue={initial.hourlyRateInr ?? ""}
              className="w-full rounded-xl border border-input bg-background pl-8 pr-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" />
          </div>
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-foreground mb-2">Specializations *</legend>
        <div className="flex flex-wrap gap-2">
          {SPECIALIZATIONS.map((s) => (
            <button key={s} type="button" onClick={() => toggle(specializations, setSpecializations, s)}
              aria-pressed={specializations.includes(s)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all squishy-click ${specializations.includes(s) ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary hover:text-primary"}`}>
              {SPEC_LABELS[s]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-foreground mb-2">Languages spoken</legend>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((l) => (
            <button key={l.value} type="button" onClick={() => toggle(languages, setLanguages, l.value)}
              aria-pressed={languages.includes(l.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all squishy-click ${languages.includes(l.value) ? "bg-secondary text-secondary-foreground border-secondary" : "bg-background text-muted-foreground border-border hover:border-secondary hover:text-secondary"}`}>
              {l.label}
            </button>
          ))}
        </div>
      </fieldset>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-xl text-destructive text-sm">
          <AlertCircle size={16} aria-hidden="true" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm">
          <CheckCircle2 size={16} aria-hidden="true" />
          Profile saved successfully.
        </div>
      )}

      <button type="submit" disabled={loading || specializations.length === 0}
        className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click">
        {loading ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
