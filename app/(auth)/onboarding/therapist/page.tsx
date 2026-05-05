"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { completeTherapistOnboarding } from "@/actions/auth/onboarding";
import { Icon } from "@/components/ui/icon";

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

export default function TherapistOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>(["en"]);

  function toggle<T>(arr: T[], setArr: (v: T[]) => void, val: T) {
    setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 1) { setStep(2); return; }

    setError("");
    setLoading(true);
    const fd = new FormData(e.currentTarget);

    try {
      await completeTherapistOnboarding({
        fullName: fd.get("fullName") as string,
        bio: fd.get("bio") as string,
        specializations,
        languages,
        yearsExperience: Number(fd.get("yearsExperience")) || 0,
        hourlyRateInr: Number(fd.get("hourlyRateInr")) || undefined,
        preferredLanguage: (fd.get("preferredLanguage") as string) ?? "en",
      });
      router.push("/therapist/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-card rounded-2xl shadow-md border border-border p-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>1</div>
            <div className={`flex-1 h-0.5 ${step === 2 ? "bg-primary" : "bg-border"}`} />
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step === 2 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>2</div>
          </div>
          <h1 className="text-xl font-semibold text-card-foreground">
            {step === 1 ? "Your profile" : "Specializations & rates"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {step === 1 ? "Tell families about yourself" : "Help parents find the right match"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 && (
            <>
              <div className="space-y-1.5">
                <label htmlFor="fullName" className="text-sm font-semibold text-foreground">Full name *</label>
                <input id="fullName" name="fullName" type="text" required minLength={2}
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                  placeholder="Dr. Priya Sharma" />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bio" className="text-sm font-semibold text-foreground">Bio</label>
                <textarea id="bio" name="bio" rows={3} maxLength={600}
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all resize-none"
                  placeholder="I specialise in early intervention for autism spectrum disorder with 8+ years of experience..." />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="yearsExperience" className="text-sm font-semibold text-foreground">Years experience</label>
                  <input id="yearsExperience" name="yearsExperience" type="number" min={0} max={50}
                    className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                    placeholder="0" />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="preferredLanguage" className="text-sm font-semibold text-foreground">Primary language</label>
                  <select id="preferredLanguage" name="preferredLanguage"
                    className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all">
                    {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                  </select>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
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

              <div className="space-y-1.5">
                <label htmlFor="hourlyRateInr" className="text-sm font-semibold text-foreground">Hourly rate (₹)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">₹</span>
                  <input id="hourlyRateInr" name="hourlyRateInr" type="number" min={0} max={100000}
                    className="w-full rounded-xl border border-input bg-background pl-8 pr-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                    placeholder="1500" />
                </div>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <Icon name="info" className="text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-amber-800">Credential verification required</p>
                    <p className="text-xs text-amber-700 mt-0.5">After submitting, upload your qualification documents from your profile page. You will be visible to families only after admin verification.</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-xl text-destructive text-sm">
              <Icon name="error" size={16} />
              {error}
            </div>
          )}

          <div className="flex gap-3">
            {step === 2 && (
              <button type="button" onClick={() => setStep(1)}
                className="flex-1 rounded-full border border-border px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-all squishy-click">
                ← Back
              </button>
            )}
            <button type="submit" disabled={loading || (step === 2 && specializations.length === 0)}
              className="flex-1 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click">
              {loading ? "Saving…" : step === 1 ? "Continue →" : "Complete setup"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
