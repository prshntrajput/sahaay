"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createChild } from "@/actions/children/index";
import { CONDITIONS } from "@/lib/validation/children";
import { AlertCircle } from "lucide-react";

const CONDITION_LABELS: Record<string, string> = {
  autism:                 "Autism Spectrum",
  adhd:                   "ADHD",
  speech_delay:           "Speech Delay",
  learning_disability:    "Learning Disability",
  sensory_processing:     "Sensory Processing",
  down_syndrome:          "Down Syndrome",
  cerebral_palsy:         "Cerebral Palsy",
  intellectual_disability:"Intellectual Disability",
  anxiety:                "Anxiety",
  other:                  "Other",
};

export default function ChildForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [conditions, setConditions] = useState<string[]>([]);

  function toggleCondition(c: string) {
    setConditions((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const fd = new FormData(e.currentTarget);
    try {
      const result = await createChild({
        fullName:          fd.get("fullName") as string,
        dateOfBirth:       fd.get("dateOfBirth") as string,
        gender:            (fd.get("gender") as string) || undefined,
        primaryConditions: conditions,
      });
      router.push(`/children/${result.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="fullName" className="text-sm font-semibold text-foreground">
          Child&apos;s full name <span aria-hidden="true">*</span>
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          required
          minLength={2}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
          placeholder="Arjun Sharma"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="dateOfBirth" className="text-sm font-semibold text-foreground">
          Date of birth <span aria-hidden="true">*</span>
        </label>
        <input
          id="dateOfBirth"
          name="dateOfBirth"
          type="date"
          required
          max={new Date().toISOString().split("T")[0]}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="gender" className="text-sm font-semibold text-foreground">
          Gender
        </label>
        <select
          id="gender"
          name="gender"
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
        >
          <option value="">Prefer not to say</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-foreground mb-2">
          Conditions (select all that apply)
        </legend>
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => toggleCondition(c)}
              aria-pressed={conditions.includes(c)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all squishy-click ${
                conditions.includes(c)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border hover:border-primary hover:text-primary"
              }`}
            >
              {CONDITION_LABELS[c] ?? c}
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

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click"
      >
        {loading ? "Saving…" : "Add child"}
      </button>
    </form>
  );
}
